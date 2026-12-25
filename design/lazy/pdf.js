// Reading PDF pages with Mozilla's PDF.js. Loaded the first time a PDF is opened.
import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist'
GlobalWorkerOptions.workerSrc='/design-pdf-worker.js'
export {getDocument}
