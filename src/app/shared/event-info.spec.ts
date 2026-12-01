import { involvedLine } from './event-info';

const calls = (...keys: string[]) => keys.map((key) => ({ key }));

describe('involvedLine', () => {
  it('lists every open call for a full event', () => {
    expect(involvedLine('DevFest', calls('tickets', 'speakers', 'sponsors', 'partners'))).toBe(
      'Attend, speak, sponsor or partner with DevFest. Each card opens its form.'
    );
  });

  it('mentions only tickets for a meetup', () => {
    expect(involvedLine('Flutter Meetup', calls('tickets'))).toBe(
      'Attend with Flutter Meetup. The card opens its form.'
    );
  });

  it('starts with a capital without tickets', () => {
    expect(involvedLine('I/O Extended', calls('speakers', 'sponsors'))).toBe(
      'Speak or sponsor with I/O Extended. Each card opens its form.'
    );
  });

  it('is empty without calls', () => {
    expect(involvedLine('Study Jam', [])).toBe('');
  });
});
