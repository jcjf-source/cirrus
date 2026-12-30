import { Editor } from './editor.js';
import { workspace } from './shell.js';

document.title = 'Cirrus · Level editor';
document.body.innerHTML = workspace();
const editor = new Editor();
try {
  await editor.start();
} catch (error) {
  console.error(error);
  const message = document.createElement('p');
  message.className = 'loading';
  message.textContent = 'Could not open the editor. ' + error.message;
  document.body.replaceChildren(message);
}
