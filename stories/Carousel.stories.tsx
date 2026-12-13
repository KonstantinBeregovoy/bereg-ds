import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Card, Carousel } from '../src/react';
import { FIGMA } from './figma';

const items = [
  { title: 'Bereg DS', meta: 'Design system · 2026', text: 'Tokens, CSS components and React wrappers. AAA text contrast in both themes.' },
  { title: 'hdr-glow', meta: 'Open source · 2026', text: 'HDR glow for logos and text: brighter than white on HDR screens, normal on others.' },
  { title: 'CSS Unit Rulebook', meta: 'Book · 2025', text: 'Which CSS unit to use where: rem, em, ch, vw, container units.' },
  { title: 'Plain A11y', meta: 'Chrome extension', text: 'Accessibility checks in plain words for designers and developers.' },
  { title: 'Jay a11y-validator', meta: 'Open source · 2026', text: 'Structural accessibility rules that Lighthouse does not catch.' },
  { title: 'Interop 2027', meta: 'Web standards', text: 'Focus Area proposal for the Temporal API.' },
];
const slides = items.map((i) => (
  <Card key={i.title} title={i.title} meta={i.meta} href={`#${i.title.toLowerCase().replace(/\W+/g, '-')}`}>{i.text}</Card>
));

const meta = {
  title: 'Components/Carousel',
  component: Carousel,
  parameters: {
    docs: {
      description: {
        component: `WAI-ARIA APG carousel. Bar: optional Pause / Play (first in the tab order), label (Mono 13, caps, muted), counter (Mono 13, "02 / 06"), Previous and Next (small secondary buttons with arrows, hidden text "Previous slide", "Next slide"). Previous / Next wrap from the last position to the first. Slides: role group, aria-roledescription "slide", named "2 of 6"; slides out of view are inert. Gap 24. \`slidesPerView\` sets how many slides are visible; a container narrower than \`minSlideWidth\` (15rem) per slide shows fewer, down to 1. Optional numbered picker (current: accent fill). Autoplay: off by default; not started when motion is reduced; pauses under the pointer; stops when keyboard focus enters and restarts only from the button; the status message is silent while rotating. Swipe left / right on touch screens. [Figma](${FIGMA})`,
      },
    },
  },
  args: { label: 'Projects', children: slides },
} satisfies Meta<typeof Carousel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ThreePerView: Story = { name: 'Three per view', args: { slidesPerView: 3 } };

export const WithPicker: Story = { name: 'With picker', args: { picker: true } };

export const Autoplay: Story = {
  name: 'Autoplay (optional)',
  args: { autoplay: true, slidesPerView: 3 },
  parameters: { docs: { description: { story: 'Not started when the reader prefers reduced motion; the progress line is hidden then too. Press Play to start it.' } } },
};

export const Narrow: Story = {
  name: 'Narrow container (3 per view asked)',
  args: { slidesPerView: 3, picker: true },
  decorators: [(Story) => <div style={{ maxWidth: '20rem' }}><Story /></div>],
};

export const Keyboard: Story = {
  name: 'Keyboard: next wraps to the first slide',
  args: { children: slides.slice(0, 3) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole('button', { name: 'Next slide' });
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Previous slide' })).toHaveFocus();
    await userEvent.tab();
    await expect(next).toHaveFocus();
    await userEvent.keyboard('{Enter}{Enter}');
    await expect(canvas.getByRole('group', { name: '3 of 3' })).not.toHaveAttribute('inert');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('group', { name: '1 of 3' })).not.toHaveAttribute('inert');
    // Only the visible slide's link is in the tab order.
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Bereg DS' })).toHaveFocus();
  },
};
