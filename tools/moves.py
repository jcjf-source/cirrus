"""Fits two motion-capture clips to the gladiator and writes js/moves.js. Only needed to change how he runs or turns round:
    blender -b --factory-startup -P tools/moves.py -- "Great Sword Run.fbx" "Great Sword 180 Turn.fbx"
The clips are from mixamo.com, without skin, 60 frames a second. Their licence covers a game made with them but not handing the
files on, so they are not kept here."""
import os
import sys

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
RUN, TURN = sys.argv[sys.argv.index('--') + 1:][:2]
AXES = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)  # Blender's axes to the game's: y up, z ahead, x to his left
# the gladiator's own measures, as in js/herorig.js
HIP, WAIST, SHOULDER, ARM = 1.06, 0.08, np.array([0, 0.5, -0.01]), 0.315 + 0.295


def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:
        bpy.ops.import_scene.fbx(filepath=path)
    except AttributeError:
        bpy.ops.wm.fbx_import(filepath=path)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    a, b = (int(v) for v in arm.animation_data.action.frame_range)
    unit = lambda m: m / np.linalg.norm(m, axis=0)
    name = lambda n: n.split(':')[-1]
    W = arm.matrix_world
    rest = {name(k.name): np.array(W @ k.matrix_local) for k in arm.data.bones}
    P, R = {k: [] for k in rest}, {k: [] for k in rest}
    for f in range(a, b + 1):
        bpy.context.scene.frame_set(f)
        for k in arm.pose.bones:
            m = np.array(arm.matrix_world @ k.matrix)
            P[name(k.name)].append(AXES @ m[:3, 3])
            # how far it has turned from the pose the skeleton was made in
            R[name(k.name)].append(AXES @ unit(m[:3, :3]) @ unit(rest[name(k.name)][:3, :3]).T @ AXES.T)
    return {k: np.array(v) for k, v in P.items()}, {k: np.array(v) for k, v in R.items()}, {k: AXES @ v[:3, 3] for k, v in rest.items()}


def euler(M):  # yaw, pitch, roll, in three.js's order YXZ
    return np.unwrap(np.array([[np.arctan2(m[0, 2], m[2, 2]), np.arcsin(np.clip(-m[1, 2], -1, 1)), np.arctan2(m[1, 0], m[1, 1])] for m in M]), axis=0)


def turned(y):
    c, s = np.cos(y), np.sin(y)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def body(P, R, rest, yaw):
    """Everything about the pose that js/hero.js wants to know, frame by frame, seen by somebody who faces along `yaw`."""
    n, big = len(P['Hips']), HIP / rest['Hips'][1]
    T = lambda M: np.transpose(M, (0, 2, 1))
    face = np.array([turned(y) for y in yaw])
    hips, chest, head = T(face) @ R['Hips'], T(face) @ R['Spine2'], T(face) @ R['Head']
    out = {}
    out['hY'], out['hP'], out['hR'] = euler(hips).T
    out['tY'], out['tP'], out['tR'] = euler(T(hips) @ chest).T
    out['nY'], out['nP'], out['nR'] = euler(T(chest) @ head).T
    out['hy'] = (P['Hips'][:, 1] - rest['Hips'][1]) * big
    # arms and sword, in the space of his chest, at the size of his arms
    long = np.linalg.norm(rest['RightArm'] - rest['RightForeArm']) + np.linalg.norm(rest['RightForeArm'] - rest['RightHand'])
    mid = (P['RightArm'] + P['LeftArm']) / 2
    into = lambda v: np.einsum('nji,nj->ni', R['Spine2'], v) * ARM / long + SHOULDER
    palm = lambda s: into(P[s + 'Hand'] * 0.25 + P[s + 'HandMiddle1'] * 0.75 - mid)
    r, l = palm('Right'), palm('Left')
    hilt = r - l
    apart = np.linalg.norm(hilt, axis=1)
    hilt /= apart[:, None]
    at = r + hilt * 0.12  # the sword is held 0.12 below its guard
    out['px'], out['py'], out['pz'] = at.T
    out['a'], out['p'] = np.unwrap(np.arctan2(hilt[:, 0], hilt[:, 2])), np.arcsin(hilt[:, 1])
    k = into(P['RightHandMiddle1'] - P['RightHand'] + mid) - into(mid)  # the edge looks where the knuckles do
    ca, sa, cp, sp = np.cos(out['a']), np.sin(out['a']), np.cos(out['p']), np.sin(out['p'])
    out['r'] = np.unwrap(np.arctan2(k[:, 0] * -sa * sp + k[:, 1] * cp - k[:, 2] * ca * sp, k[:, 0] * ca - k[:, 2] * sa))
    out['lo'] = -0.12 - apart
    out['by'] = hilt
    k -= hilt * np.einsum('ni,ni->n', k, hilt)[:, None]
    out['bx'] = k / np.linalg.norm(k, axis=1)[:, None]
    for s in ('Right', 'Left'):
        S, E, H = (into(P[s + b] - mid) for b in ('Arm', 'ForeArm', 'Hand'))
        d = (H - S) / np.linalg.norm(H - S, axis=1)[:, None]
        e = E - S - d * np.einsum('ni,ni->n', E - S, d)[:, None]
        e = (e / np.linalg.norm(e, axis=1)[:, None]).mean(axis=0)
        out['pole' + s[0]] = e / np.linalg.norm(e)
    return out


P, R, rest = load(RUN)
N = len(P['Hips']) - 1  # the last frame is the first again
print('run', N, 'frames,', round((P['Hips'][N] - P['Hips'][0])[2] / (N / 60) * HIP / rest['Hips'][1], 2), 'm/s at his size')
run = body(P, R, rest, np.zeros(N + 1))
pace = (P['Hips'][N, 2] - P['Hips'][0, 2]) / N

# when each foot is down: it stands still in the world
foot = {}
for s in ('Left', 'Right'):
    z, y = P[s + 'Foot'][:N, 2], P[s + 'Foot'][:N, 1]
    ahead = np.append(P[s + 'Foot'][1:N, 2], z[0] + pace * N) - z
    toe = P[s + 'ToeBase'][:N, 1]
    down = (ahead < pace * 0.45) & (toe < toe.min() + 0.06)
    first = next(i for i in range(N) if down[i] and not down[i - 1])
    foot[s] = (first, int(down.sum()))
    print(s, 'lands at frame', first, 'and stands for', down.sum(), 'of', N)
start = foot['Left'][0]
stance = (foot['Left'][1] + foot['Right'][1]) / 2 / N

# one stride of either foot, both sides taken together: standing, then swinging
grid = np.linspace(0, 1, 13)
steps = {k: [] for k in ('sy', 'sp', 'wy', 'wp', 'we')}
for s in ('Left', 'Right'):
    i0, n = foot[s]
    long = lambda v, w=0: np.interp(np.arange(i0, i0 + N + 1), np.arange(-1, 2 * N + 1), np.concatenate([[v[N - 1] - w], v[:N], v[:N] + w, [v[0] + 2 * w]]))
    y, z, p = long(P[s + 'Foot'][:, 1] - rest[s + 'Foot'][1]), long(P[s + 'Foot'][:, 2], pace * N), long(np.unwrap(euler(R[s + 'Foot'])[:, 1]))
    a, b = grid * n, n + grid * (N - n)
    at = lambda v, q: np.interp(q, np.arange(N + 1), v)
    steps['sy'].append(at(y, a)), steps['sp'].append(at(p, a)), steps['wy'].append(at(y, b)), steps['wp'].append(at(p, b))
    e = at(z, b)
    steps['we'].append((e - e[0]) / (e[-1] - e[0]))
steps = {k: np.mean(v, axis=0) for k, v in steps.items()}
steps['sy'], steps['wy'] = np.maximum(0, steps['sy']), np.maximum(0, steps['wy'])
side = [float(np.mean((P[s + 'Foot'] - P['Hips'])[:, 0])) for s in ('Left', 'Right')]
toes = [float(np.median(np.sin(euler(R[s + 'Foot'])[[(foot[s][0] + i) % N for i in range(foot[s][1])], 0]))) for s in ('Left', 'Right')]

KEYS = ['hy', 'hY', 'hP', 'hR', 'tY', 'tP', 'tR', 'nY', 'nP', 'nR', 'px', 'py', 'pz', 'a', 'p', 'r', 'lo']


def waves(v, harmonics=4):
    """A channel of the run as its mean and a few sines, so that it closes on itself and has no jitter left in it."""
    v = np.roll(v[:N], -start)
    f = np.fft.rfft(v) / N
    return [f[0].real] + [q for h in range(1, harmonics + 1) for q in (2 * f[h].real, -2 * f[h].imag)]


Pt, Rt, rt = load(TURN)
n = len(Pt['Hips'])
yaw = np.unwrap(np.arctan2(Rt['Hips'][:, 0, 2], Rt['Hips'][:, 2, 2]))
yaw = (yaw - yaw[0]) * np.pi / abs(yaw[-1] - yaw[0])
# the hips swing about the way he is going; what is left once that is smoothed is his own movement
soft = np.convolve(np.pad(yaw, 3, mode='edge'), np.ones(7) / 7, mode='valid')
soft = (soft - soft[0]) * yaw[-1] / (soft[-1] - soft[0])
turn = body(Pt, Rt, rt, soft)
knots = np.linspace(0, n - 1, 14)
print('turn', n, 'frames, yaw', np.round(np.degrees(soft[::4])))

num = lambda v: '[' + ', '.join(('%.3f' % q).rstrip('0').rstrip('.').replace('-0,', '0,') or '0' for q in v) + ']'
# where the blade points has no good angles while it stands upright: along it, and out of its edge
LIKE = [k for k in KEYS if k not in 'apr']
blade = {k + 'xyz'[i]: turn[k][:, i] for k in ('by', 'bx') for i in range(3)}
out = ['// How the gladiator runs and turns round: motion capture fitted to his size by tools/moves.py, which writes this file.',
       '// hy hips up; h t n hips, chest on hips, head on chest, each Y yaw P pitch R roll; px py pz a p r the sword, as in js/hero.js; lo left hand along the hilt',
       '// each: its mean, then cosine and sine of one, two, three and four times the stride. The stride begins as the left foot lands',
       'export const RUN = {'] + ['  %s: %s,' % (k, num(waves(run[k]))) for k in KEYS] + ['};',
       '// a stride of one foot: how long it stands; height and pitch while it does; height, pitch and the way covered while it swings',
       'export const STEP = {', '  stance: %.3f,' % stance, '  side: %s,' % num(side), '  toes: %s,' % num(toes)] + ['  %s: %s,' % (k, num(v)) for k, v in steps.items()] + ['};',
       '// which way the elbows point', 'export const ELBOW = { R: %s, L: %s };' % (num(run['poleR']), num(run['poleL'])),
       '// half a turn to his right, in even steps from beginning to end. by the way the blade points, bx the way its edge does',
       'export const TURN = {', '  yaw: %s,' % num(np.interp(knots, np.arange(n), soft))] + ['  %s: %s,' % (k, num(np.interp(knots, np.arange(n), v))) for k, v in [(k, turn[k]) for k in LIKE] + list(blade.items())] + ['};', '']
open(os.path.join(HERE, '..', 'js', 'moves.js'), 'w', encoding='utf8', newline='\n').write('\n'.join(out))
