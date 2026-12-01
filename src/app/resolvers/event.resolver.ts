import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, ResolveFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { SiteContentService } from '../services/site-content.service';
import { EventPageView } from '../shared/view-models';

export const eventResolver: ResolveFn<EventPageView> = (route) => {
  const toEvents = new RedirectCommand(inject(Router).parseUrl('/events'));
  const id = route.paramMap.get('id') ?? '';
  return inject(SiteContentService)
    .event(id)
    .pipe(map((view) => view ?? toEvents));
};

export const eventIdParams = () =>
  inject(SiteContentService)
    .eventIds()
    .pipe(map((ids) => ids.map((id) => ({ id }))));

export const latestDevfestGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(SiteContentService)
    .latestDevfestPath()
    .pipe(map((path) => router.parseUrl(path)));
};

export const devfestYearGuard: CanActivateFn = (route) => {
  const year = route.paramMap.get('year') ?? '';
  return inject(Router).parseUrl(/^\d{4}$/.test(year) ? `/events/devfest-${year}` : '/events');
};
