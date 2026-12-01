import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {loadFont as loadHand} from '@remotion/google-fonts/PatrickHand';

export const MARKER = loadMarker('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const HANDWRITING = loadHand('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
