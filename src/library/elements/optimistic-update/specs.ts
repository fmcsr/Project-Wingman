import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';

const ENTER = `${MATERIAL_DURATION.short4}ms, ${MATERIAL_EASING.standardDecelerate}`;
const SETTLE = `${MATERIAL_DURATION.short3}ms, ${MATERIAL_EASING.standard}`;

/**
 * Parts of the Optimistic update element, in the order they appear. `value` fields are the actual values from
 * OptimisticUpdate, and its timing is the one OptimisticUpdate runs.
 */
export const optimisticUpdateSpecs: UiElementSpec[] = [
  {
    id: 'optimistic-update',
    name: 'Optimistic update',
    variant: 'Sent message · dimmed until delivered',
    summary:
      'Showing the result before the server answers: the message is in the thread the moment Send is clicked, a little dimmed, and settles when the server has it. Nothing waits on the network, so the app feels instant; and because most requests succeed, the rare failure is shown where it happened, not hidden.',
    aliases: [
      'optimistic ui',
      'instant update',
      'latency compensation',
      'pending message',
      'sending state',
      'show it before the server says ok',
      'useOptimistic',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'In place at once',
        value: `the thread moves up by the new row · ${ENTER} · the row fades in to opacity: 0.5`,
        plain:
          'The message joins the thread as Send is clicked and the composer empties, before any answer. Dimmed, it says it’s still on its way without a spinner.',
      },
      {
        kind: 'behavior',
        term: 'Settle',
        value: `opacity: 0.5 → 1 · ${SETTLE}`,
        plain: 'When the server has it, the message comes up to full strength: a quiet change, since this is what almost always happens.',
      },
      {
        kind: 'behavior',
        term: 'Roll back where people can see it',
        value: `the failed row stays at 0.5 · a red mark and “Not sent · Retry” fade in, ${SETTLE}`,
        plain:
          'When it fails, the message doesn’t vanish or jump: it stays where it was written and says so, with a way to try again. A change that can’t stay, like a like or a moved card, goes back the way it came, slowly enough to be seen, with a word on why.',
      },
      {
        kind: 'behavior',
        term: 'When not to',
        value: 'payments, deletes, anything hard to undo',
        plain:
          'Only show the result early when it almost always succeeds and a failure is easy to repair. When it matters that it really happened, show the wait.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'the thread doesn’t move · rows and states switch in place',
        plain:
          'When people turn motion down, the new message simply appears at the bottom and its state changes in place; the dimming and the red mark say the same thing without movement.',
      },
      {
        kind: 'appearance',
        term: 'Sending',
        value: 'opacity: 0.5 · no spinner',
        plain: 'Half strength is enough to read the message and to see it isn’t in yet.',
      },
    ],
    platforms: {
      ios: {
        name: 'Optimistic update',
        api: 'Custom; no built-in component (change the SwiftUI state first, and put it back if the request throws)',
      },
      android: {
        name: 'Optimistic update',
        api: 'Custom; no built-in component (change the UI state first, and put it back if the request fails)',
      },
      web: { name: 'Optimistic update', api: 'React useOptimistic' },
    },
    useInstead: [
      {
        element: 'success-animation',
        when: 'When the result can’t be shown before the server agrees, like a payment: show the wait, then the success.',
      },
      {
        element: 'progress-button',
        when: 'When people should see the wait, like submitting a form that can be turned down.',
      },
      {
        element: 'read-receipts',
        when: 'To show what happens after delivery: delivered, then read.',
      },
      {
        element: 'toast-stack',
        when: 'To report a failure that has no place on the screen, like a sync in the background.',
      },
    ],
  },
  {
    id: 'optimistic-update-failed',
    name: 'Failed message',
    variant: 'Not sent · kept in place',
    summary:
      'A message the server turned down. It stays where it was written, still dimmed, with a red mark in the photo’s column and a status line under it, so nothing the person typed is lost.',
    aliases: ['unsent message', 'send failed', 'message error'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Red mark',
        value: {
          light: '15px circle · #c62828 · “Not sent” 12px #c62828',
          dark: '15px circle · #ff6b6b · “Not sent” 12px #ff6b6b',
        },
        plain: 'A small red circle with an exclamation mark where the photo would be, and the status in the same red.',
      },
      {
        kind: 'behavior',
        term: 'Make room',
        value: `the thread moves up 18px for the status line · ${ENTER}`,
        plain: 'The status line opens under the message, and closes again once it’s sent.',
      },
    ],
  },
  {
    id: 'optimistic-update-retry',
    name: 'Retry',
    htmlTag: '<button>',
    variant: 'Link-style, in the status line',
    summary: 'Sends the message again, right where it failed. While it’s on its way the status line says Sending…, then it settles like any other.',
    aliases: ['try again', 'resend'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Sending again',
        value: `“Not sent · Retry” → “Sending…” → gone · ${SETTLE}`,
        plain: 'The red line gives way to a gray Sending…, then the message comes up to full strength and the line closes.',
      },
    ],
  },
  {
    id: 'optimistic-update-send',
    name: 'Send button',
    htmlTag: '<button>',
    variant: 'Filled once there’s text',
    summary: 'Sends what’s typed. It fills with the accent once there’s something to send.',
    aliases: ['send', 'paper plane button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Ready',
        value: {
          light: 'background: #13795b · 28px · border-radius: 6px',
          dark: 'background: #4cc497 · 28px · border-radius: 6px',
        },
        plain: 'The accent fades in behind the paper plane as soon as the composer has text.',
      },
    ],
  },
];
