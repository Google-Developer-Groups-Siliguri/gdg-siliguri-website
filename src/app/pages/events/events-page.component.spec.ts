import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import eventsFixture from '../../generated/fixtures/events.json';
import siteFixture from '../../generated/fixtures/site.json';
import type { EventsBundle, SiteBundle } from '../../services/bundle-types';
import { SiteContentService } from '../../services/site-content.service';
import { toEventsView } from '../../shared/content';
import { EventsView } from '../../shared/view-models';
import { EventsPageComponent } from './events-page.component';

const site = siteFixture as unknown as SiteBundle;
const events = eventsFixture as unknown as EventsBundle;
const AFTER_ALL_EVENTS = Date.parse('2027-06-01T00:00:00Z');

function viewWithPast(pastEvents: boolean): EventsView {
  const sections = { ...site.site.sections, pastEvents };
  return toEventsView({ ...site, site: { ...site.site, sections } }, events, AFTER_ALL_EVENTS);
}

describe('EventsPageComponent', () => {
  it('shows past events once fresh data switches them on after the prerendered copy', () => {
    const prerendered = viewWithPast(false);
    const live = new BehaviorSubject<EventsView>(prerendered);
    TestBed.configureTestingModule({
      imports: [EventsPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { data: of({ data: prerendered }) } },
        { provide: SiteContentService, useValue: { events: () => live } },
      ],
    });
    const fixture = TestBed.createComponent(EventsPageComponent);
    const page = fixture.nativeElement as HTMLElement;
    const pastSection = () => page.querySelector('[aria-label="Past events"]');

    fixture.detectChanges();
    expect(pastSection()).toBeNull();

    live.next(viewWithPast(true));
    fixture.detectChanges();
    expect(pastSection()?.textContent).toContain('DevFest Siliguri 2025');
  });
});
