import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { firstValueFrom } from 'rxjs';
import { eventIdParams } from './resolvers/event.resolver';
import { moduleIdParams, modulePathParams } from './resolvers/module-page.resolver';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'events/:id',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Client,
    getPrerenderParams: () => firstValueFrom(eventIdParams()),
  },
  { path: 'devfest', renderMode: RenderMode.Client },
  { path: 'devfest/:year', renderMode: RenderMode.Client },
  { path: 'devfest/schedule', renderMode: RenderMode.Client },
  { path: 'devfest/tickets', renderMode: RenderMode.Client },
  {
    path: 'm/:moduleId',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Client,
    getPrerenderParams: () => firstValueFrom(moduleIdParams()),
  },
  {
    path: ':modulePath',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Client,
    getPrerenderParams: () => firstValueFrom(modulePathParams()),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
