import { inject, Injectable } from '@angular/core';
import { combineLatest, Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  devfestYears,
  latestDevfest,
  siteViewOf,
  toEventPageView,
  toEventsView,
  toHomeView,
  toShowcaseItems,
  toTeam,
} from '../shared/content';
import { eventPath } from '../shared/event-types';
import {
  toLegacyEventPageView,
  toLegacyEventsView,
  toLegacyHomeView,
  toLegacySiteView,
  toLegacyTeam,
} from '../shared/legacy-content';
import {
  findPageModule,
  modulePageParams,
  showcasePageModule,
  showcasePath,
  toBlogPosts,
  toModuleView,
} from '../shared/modules';
import {
  BlogPost,
  BlogsView,
  ContentPage,
  EventPageView,
  EventsView,
  HomeView,
  ModulePageView,
  ShowcaseCard,
  ShowcaseView,
  SiteView,
  TeamMember,
} from '../shared/view-models';
import type { EventBundle, SiteBundle } from './bundle-types';
import { DataService } from './data.service';
import { LegacyDataService } from './legacy-data.service';

const HOME_BLOGS_PAGE = 10;
export const LEGACY_EVENT_ID = 'devfest';

@Injectable({
  providedIn: 'root',
})
export class SiteContentService {
  private readonly data = inject(DataService);
  private readonly legacy = inject(LegacyDataService);
  readonly useRtdb = environment.dataSource === 'rtdb';
  private readonly useFixtures = environment.dataSource === 'fixture';

  site(): Observable<SiteView> {
    if (this.useRtdb) {
      return this.legacy.getEventData().pipe(map(toLegacySiteView));
    }
    return this.data.getSiteBundle().pipe(map(siteViewOf));
  }

  home(): Observable<HomeView> {
    if (this.useRtdb) {
      return combineLatest({
        event: this.legacy.getEventData(),
        gdgFaqs: this.legacy.getAllGDGFAQS(),
        feedbacks: this.legacy.getAllFeedbacks(),
        sponsors: this.legacy.getAllSponsors(),
        partners: this.legacy.getAllCommunityPartners(),
        events: this.legacy.getCommunityEventsData(),
      }).pipe(map((sources) => toLegacyHomeView(sources, Date.now())));
    }
    return this.data.getSiteBundle().pipe(map((site) => toHomeView(site, Date.now())));
  }

  team(): Observable<TeamMember[]> {
    if (this.useRtdb) {
      return this.legacy.getAllTeams().pipe(map(toLegacyTeam));
    }
    return this.data.getSiteBundle().pipe(map(toTeam));
  }

  events(): Observable<EventsView> {
    if (this.useRtdb) {
      return combineLatest({
        events: this.legacy.getCommunityEventsData(),
        event: this.legacy.getEventData(),
      }).pipe(map((sources) => toLegacyEventsView(sources, Date.now())));
    }
    return combineLatest([this.data.getSiteBundle(), this.data.getEventsBundle()]).pipe(
      map(([site, events]) => toEventsView(site, events, Date.now()))
    );
  }

  event(id: string): Observable<EventPageView | null> {
    if (this.useRtdb) {
      if (id !== LEGACY_EVENT_ID) {
        return of(null);
      }
      return combineLatest({
        event: this.legacy.getEventData(),
        speakers: this.legacy.getAllSpeakers(),
        schedule: this.legacy.getAllSchedules(),
        faqs: this.legacy.getAllFAQS(),
        sponsors: this.legacy.getAllSponsors(),
        partners: this.legacy.getAllCommunityPartners(),
      }).pipe(map((sources) => toLegacyEventPageView(sources, Date.now())));
    }
    return this.eventIds().pipe(
      switchMap((ids) =>
        ids.includes(id)
          ? combineLatest([this.data.getSiteBundle(), this.data.getEventBundle(id)]).pipe(
              map(([site, bundle]) => toEventPageView(site, bundle, Date.now()))
            )
          : of(null)
      )
    );
  }

  eventIds(): Observable<string[]> {
    if (this.useRtdb) {
      return of([LEGACY_EVENT_ID]);
    }
    return this.data.getEventsBundle().pipe(map((bundle) => bundle.items.map((event) => event.id)));
  }

  latestDevfestPath(): Observable<string> {
    if (this.useRtdb) {
      return of(eventPath(LEGACY_EVENT_ID));
    }
    return this.data.getEventsBundle().pipe(
      map((bundle) => {
        const latest = latestDevfest(bundle.items);
        return latest ? eventPath(latest.id) : '/events';
      })
    );
  }

  archiveYears(): Observable<number[]> {
    if (this.useRtdb) {
      return of([]);
    }
    return this.data.getEventsBundle().pipe(map((bundle) => devfestYears(bundle.items)));
  }

  showcase(year?: number): Observable<ShowcaseView | null> {
    if (this.useRtdb) {
      return of(null);
    }
    return combineLatest([this.data.getSiteBundle(), this.archiveYears()]).pipe(
      switchMap(([site, years]) => {
        const path = showcasePath(site.site, site.modules);
        if (!path || !years.length) {
          return of(null);
        }
        const module = showcasePageModule(site.modules);
        const source = module?.source.kind === 'showcase' ? module.source : undefined;
        const selected = year ?? source?.edition ?? years[0];
        return this.showcaseItems(selected).pipe(
          map((items) => ({
            site: siteViewOf(site),
            title: module?.title ?? 'Showcase',
            subtitle: module?.subtitle ?? 'Projects built by the GDG Siliguri community',
            years,
            year: selected,
            items: source?.limit ? items.slice(0, source.limit) : items,
          }))
        );
      })
    );
  }

  showcaseItems(year: number): Observable<ShowcaseCard[]> {
    if (this.useRtdb) {
      return of([]);
    }
    return this.devfestBundle(year).pipe(map((bundle) => (bundle ? toShowcaseItems(bundle) : [])));
  }

  private devfestBundle(year: number): Observable<EventBundle | null> {
    return this.data.getEventsBundle().pipe(
      switchMap((bundle) => {
        const event = bundle.items.find(
          (item) => item.type === 'devfest' && devfestYears([item])[0] === year
        );
        return event ? this.data.getEventBundle(event.id) : of(null);
      })
    );
  }

  modulePage(key: string): Observable<ModulePageView | null> {
    if (this.useRtdb) {
      return of(null);
    }
    return this.data.getSiteBundle().pipe(
      switchMap((site) => {
        const module = findPageModule(site.modules, key);
        if (!module) {
          return of(null);
        }
        const source = module.source;
        const showcase =
          source.kind === 'showcase'
            ? this.archiveYears().pipe(
                switchMap((years) => {
                  const year = source.edition ?? years[0];
                  return year ? this.devfestBundle(year) : of(null);
                }),
                map((bundle) => bundle?.showcase ?? [])
              )
            : of(site.showcaseFeatured);
        return showcase.pipe(
          map((items) => {
            const view = toModuleView(module, { showcase: items, blogs: site.blogs });
            return view ? { site: siteViewOf(site), module: view } : null;
          })
        );
      })
    );
  }

  modulePageParams(): Observable<{ ids: string[]; paths: string[] }> {
    if (this.useRtdb) {
      return of({ ids: [], paths: [] });
    }
    return this.data.getSiteBundle().pipe(map((site) => modulePageParams(site.site, site.modules)));
  }

  contentPage(path: string): Observable<ContentPage | null> {
    if (this.useRtdb) {
      return of(null);
    }
    return this.data.getSiteBundle().pipe(
      switchMap((site) =>
        path === showcasePath(site.site, site.modules)
          ? this.showcase().pipe(
              map((showcase): ContentPage | null => (showcase ? { kind: 'showcase', showcase } : null))
            )
          : this.modulePage(path).pipe(
              map((page): ContentPage | null => (page ? { kind: 'module', page } : null))
            )
      )
    );
  }

  blogs(): Observable<BlogsView> {
    if (this.useRtdb) {
      return this.legacy.getHashnodeBlogs().pipe(map((posts) => ({ posts, pageable: false })));
    }
    return this.data.getSiteBundle().pipe(switchMap((site) => this.siteBlogs(site)));
  }

  blogsPage(pageToken?: string): Observable<{ posts: BlogPost[]; next?: string }> {
    return this.data
      .getBlogsPage(pageToken)
      .pipe(map((page) => ({ posts: toBlogPosts(page.items), next: page.next })));
  }

  private siteBlogs(site: SiteBundle): Observable<BlogsView> {
    if (!site.site.sections.blogs) {
      return of({ posts: [], pageable: false });
    }
    if (site.blogs.length || this.useFixtures) {
      return of({
        posts: toBlogPosts(site.blogs),
        pageable: !this.useFixtures && site.blogs.length >= HOME_BLOGS_PAGE,
      });
    }
    return this.legacy.getHashnodeBlogs().pipe(map((posts) => ({ posts, pageable: false })));
  }
}
