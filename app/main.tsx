import {createRoot} from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces/standard.css'
import './globals.css'
import Garden from './page'

createRoot(document.getElementById('root')!).render(<Garden />)
