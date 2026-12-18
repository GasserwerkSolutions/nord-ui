import { setup, assign, assertEvent, type SnapshotFrom } from 'xstate';

export type Art = 'tiefe' | 'seite' | 'beides';

export interface NordContext {
  depth: number;
  hub: number;
  wellen: number;
  art: Art;
  ohne: boolean;
  inspect: boolean;
  mobile: boolean;
  selection: string | null;
  waveStart: number;
}

export type NordEvent =
  | { type: 'DEPTH'; value: number }
  | { type: 'HUB'; value: number }
  | { type: 'WELLEN'; value: number }
  | { type: 'ART'; value: Art }
  | { type: 'OHNE' }
  | { type: 'INSPECT' }
  | { type: 'MOBILE' }
  | { type: 'SELECT'; id: string }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'RESET' };

export interface NordInput {
  depth?: number;
  hub?: number;
  wellen?: number;
  art?: Art;
}

export const nordMachine = setup({
  types: {
    context: {} as NordContext,
    events: {} as NordEvent,
    input: {} as NordInput
  },
  actions: {
    setDepth: assign(({ event }) => {
      assertEvent(event, 'DEPTH');
      return { depth: Math.max(0, Math.min(1, event.value)) };
    }),
    setHub: assign(({ event }) => {
      assertEvent(event, 'HUB');
      return { hub: Math.max(0, Math.min(3, event.value)) };
    }),
    setWellen: assign(({ event }) => {
      assertEvent(event, 'WELLEN');
      return { wellen: Math.max(0, Math.min(1, event.value)) };
    }),
    setArt: assign(({ event }) => {
      assertEvent(event, 'ART');
      return { art: event.value };
    }),
    toggleOhne: assign(({ context }) => ({ ohne: !context.ohne })),
    toggleInspect: assign(({ context }) => ({
      inspect: !context.inspect,
      selection: context.inspect ? null : context.selection
    })),
    toggleMobile: assign(({ context }) => ({ mobile: !context.mobile })),
    select: assign(({ event }) => {
      assertEvent(event, 'SELECT');
      return {
        selection: event.id,
        waveStart: performance.now()
      };
    }),
    clearSelection: assign(() => ({ selection: null })),
    reset: assign(() => ({
      depth: 0.58,
      hub: 0.7,
      wellen: 0.5,
      art: 'tiefe' as const,
      ohne: false,
      inspect: false,
      mobile: false,
      selection: null,
      waveStart: 0
    }))
  },
  guards: {
    isInspect: ({ context }) => context.inspect
  }
}).createMachine({
  id: 'nord',
  context: ({ input }) => ({
    depth: input.depth ?? 0.58,
    hub: input.hub ?? 0.7,
    wellen: input.wellen ?? 0.5,
    art: input.art ?? 'tiefe',
    ohne: false,
    inspect: false,
    mobile: false,
    selection: null,
    waveStart: 0
  }),
  on: {
    DEPTH: { actions: 'setDepth' },
    HUB: { actions: 'setHub' },
    WELLEN: { actions: 'setWellen' },
    ART: { actions: 'setArt' },
    OHNE: { actions: 'toggleOhne' },
    INSPECT: { actions: 'toggleInspect' },
    MOBILE: { actions: 'toggleMobile' },
    SELECT: {
      guard: 'isInspect',
      actions: 'select'
    },
    CLEAR_SELECTION: { actions: 'clearSelection' },
    RESET: { actions: 'reset' }
  }
});

export type NordSnapshot = SnapshotFrom<typeof nordMachine>;
export type NordSend = (event: NordEvent) => void;
