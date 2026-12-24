// Whether a designer takes on work. The server and the browser share these states.
// A designer who never chose one has none, and pages then show nothing instead of guessing.
const availabilityStates={open:'Available for work',limited:'Limited availability',closed:'Currently unavailable'}
// Profiles saved before the three states only have a yes in "available". Their no was the default, so it says nothing.
const availabilityOf=p=>Object.hasOwn(availabilityStates,p?.availability||'')?p.availability:p?.available?'open':''
const takesWork=state=>state==='open'||state==='limited'
globalThis.designerAvailability={availabilityStates,availabilityOf,takesWork}
