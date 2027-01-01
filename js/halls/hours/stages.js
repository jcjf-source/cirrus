// The first landing identifies a plan even when its display name changes.
export const courts=[
  ['the-first-dial','six-landing','first-dial-court'],
  ['borrowed-time','seven-porch','bare-works-dial'],
  ['keep-it-dark','teller-vestibule','balance-court'],
  ['the-loan-office','pawn-threshold','borrower-rotunda'],
  ['clock-street','three-gate','globe-causeway'],
  ['high-water','pinion-landing','hand-pivot'],
  ['the-long-swing','hub-vestibule','hub-dial'],
  ['noon-gate','eleventh-landing','noon-forecourt'],
  ['the-citadel','zenith-vestibule','meridian-dial'],
  ['the-warrant','minute-station','dispatch-ring'],
  ['three-signs','observatory-porch','open-works-dial'],
  ['behind-the-veil','shaft-landing','thirteenth-dial'],
].map(([folder,first,main],i)=>({
  art:i<10,
  folder,first,main,slug:folder.replace(/^the-/,''),
  number:String(i+1).padStart(2,'0'),
  plan:'plans/06-court-of-hours/'+folder+'/'+folder+'.cirrus.json',
}));
