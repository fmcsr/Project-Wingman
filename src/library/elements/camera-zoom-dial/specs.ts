import type { UiElementSpec } from '../../../catalog';

/** Parts of the Camera zoom dial element, in the order they appear. `value` fields are the actual values from CameraZoomDial. */
export const cameraZoomDialSpecs: UiElementSpec[] = [
  {
    id: 'camera-zoom-dial',
    name: 'Camera zoom dial',
    htmlTag: '<div role="slider">',
    variant: 'Curved scale · opens from the lens buttons',
    summary:
      'Touch and hold a lens button and it opens into a curved dial: drag along it and the zoom moves smoothly between the lenses, then the dial folds back into the buttons.',
    aliases: [
      'zoom wheel',
      'zoom slider',
      'lens dial',
      'pinch-free zoom',
      'zoom ruler',
      'camera zoom control',
      'the zoom dial in the camera',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Touch and hold to open',
        value: 'opens in 340ms, cubic-bezier(0.32, 0.72, 0, 1) · folds back a second after the finger lifts',
        plain:
          'A tap jumps to a lens; holding a little longer turns the same buttons into the dial, so fine zoom never gets in the way of a quick one.',
      },
      {
        kind: 'behavior',
        term: 'The scale moves, not the mark',
        value: 'the dial turns under a fixed mark as the finger drags',
        plain: 'The reading always sits in the same place above the mark, so the eye stays put while the numbers slide by.',
      },
      {
        kind: 'appearance',
        term: 'Logarithmic scale',
        value: '19° per doubling · a tick every 2° · .5× to 25×',
        plain:
          'Each doubling takes the same room, so 1× to 2× is as long a drag as 5× to 10× and the low end doesn’t get squeezed.',
      },
      {
        kind: 'appearance',
        term: 'Arc',
        value: 'a 70pt band of a circle 760pt across · rgb(0 0 0 / 0.45) over the picture',
        plain: 'A gentle curve that follows the thumb’s natural swing, dark enough to read over any picture.',
      },
      {
        kind: 'behavior',
        term: 'Setting the zoom',
        value: 'iOS: AVCaptureDevice.videoZoomFactor · Android: CameraX CameraControl.setZoomRatio',
        plain:
          'The dial is drawn by the app; these set the camera’s zoom. On iPhones with a Camera Control button, iOS 18’s AVCaptureSystemZoomSlider puts the system’s own zoom dial on that button.',
      },
    ],
    platforms: {
      ios: {
        name: 'Zoom dial',
        api: 'Custom view; no built-in component (AVCaptureDevice.videoZoomFactor sets the zoom)',
      },
      android: {
        name: 'Zoom dial',
        api: 'Custom view; no built-in component (CameraX CameraControl.setZoomRatio sets the zoom)',
      },
    },
    useInstead: [
      { element: 'segmented-control', when: 'When there are only a few set choices, with nothing in between.' },
      { element: 'range-slider', when: 'To pick a value on a straight track with the mouse or a finger.' },
      { element: 'wheel-picker', when: 'To pick one value from a long list, like a time or a date.' },
    ],
  },
  {
    id: 'camera-zoom-dial-viewfinder',
    name: 'Viewfinder',
    htmlTag: '<div>',
    variant: 'Live picture · 3:4',
    summary: 'What the camera sees, zooming in and out from its middle as the zoom changes.',
    aliases: ['camera preview', 'live view', 'preview layer'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Eased zoom',
        value: '420ms, evenly in doublings',
        plain: 'A tap on a lens glides there instead of cutting, so you keep your bearings in the picture.',
      },
    ],
  },
  {
    id: 'camera-zoom-dial-value',
    name: 'Zoom reading',
    htmlTag: '<output>',
    variant: 'One decimal · above the mark',
    summary: 'The zoom right now, to one decimal, read off the dial while it’s open.',
    aliases: ['zoom factor', 'zoom level', 'magnification'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Selected in amber',
        value: '#ffb23e · 15pt, weight 600 · tabular figures · on a pill, rgb(0 0 0 / 0.45)',
        plain: 'The one accent on the screen marks what’s chosen: the reading, the lens in use and the photo mode.',
      },
    ],
  },
  {
    id: 'camera-zoom-dial-lenses',
    name: 'Lens buttons',
    htmlTag: '<button>',
    variant: '.5 · 1 · 2 · 5 · in a capsule',
    summary:
      'One button per lens: ultra wide, main, a 2× crop of the main and telephoto. The one in use is lit and shows the exact zoom; on the dial they’re its labeled marks.',
    aliases: ['zoom presets', 'lens switcher', 'zoom chips', 'zoom levels'],
    concepts: [
      {
        kind: 'appearance',
        term: 'The lens in use',
        value: '36pt circle, rgb(0 0 0 / 0.38) · amber label with ×, others 26pt with the number alone',
        plain: 'A bigger, lit button that reads “2×” or “3.6×”, so you can see the zoom even with the dial closed.',
      },
      {
        kind: 'appearance',
        term: 'Smoky capsule',
        value: 'background: rgb(0 0 0 / 0.24) · backdrop-filter: blur(12px)',
        plain: 'A faint dark pill behind the buttons, so they read over a bright sky as well as a dark room.',
      },
    ],
  },
  {
    id: 'camera-zoom-dial-shutter',
    name: 'Shutter button',
    htmlTag: '<button>',
    variant: 'White disc in a ring',
    summary: 'Takes the photo at the zoom set above; the last photo sits to its left and the front camera to its right.',
    aliases: ['capture button', 'take photo button', 'shutter release'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Disc in a ring',
        value: '74pt · 4pt white ring · 3pt black gap',
        plain: 'The camera’s biggest target, right under the thumb.',
      },
    ],
  },
];
