// Reading and writing files of other programs. Loaded the first time such a file is opened or saved.
import {initializeCanvas,readPsd,writePsdUint8Array} from 'ag-psd'
import UTIF from 'utif2'
initializeCanvas((w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}))
export {readPsd,writePsdUint8Array,UTIF}
