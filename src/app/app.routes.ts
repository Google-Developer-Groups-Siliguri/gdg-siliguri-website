import { Routes } from '@angular/router';
import { SiteLayoutComponent } from './layout/site-layout.component';
import { aboutResolver } from './resolvers/about.resolver';
import { blogsResolver } from './resolvers/blogs.resolver';
import {
  devfestYearGuard,
  eventResolver,
  latestDevfestGuard,
} from './resolvers/event.resolver';
import { eventsResolver } from './resolvers/events.resolver';
import { homeResolver } from './resolvers/home.resolver';
import { contentPageMatch, modulePageResolver } from './resolvers/module-page.resolver';
import { teamResolver } from './resolvers/team.resolver';

export const routes: Routes = [
  {
    path: '',
    component: SiteLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home-page/home-page.component').then((m) => m.HomePageComponent),
        resolve: { data: homeResolver },
      },
      {
        path: 'events',
        loadComponent: () =>
          import('./pages/events/events-page.component').then((m) => m.EventsPageComponent),
        resolve: { data: eventsResolver },
      },
      {
        path: 'team',
        loadComponent: () => import('./pages/team/team.component').then((m) => m.TeamComponent),
        resolve: { data: teamResolver },
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./pages/about/about.component').then((m) => m.AboutComponent),
        resolve: { data: aboutResolver },
      },
      {
        path: 'blogs',
        loadComponent: () =>
          import('./pages/blogs/blogs-page.component').then((m) => m.BlogsPageComponent),
        resolve: { data: blogsResolver },
      },
      {
        path: 'events/:id',
        loadComponent: () =>
          import('./pages/event/event-page.component').then((m) => m.EventPageComponent),
        resolve: { data: eventResolver },
      },
      { path: 'devfest/team', redirectTo: 'team' },
      { path: 'devfest/contact', redirectTo: 'about' },
      {
        path: 'devfest',
        pathMatch: 'full',
        canActivate: [latestDevfestGuard],
        loadComponent: () =>
          import('./pages/events/events-page.component').then((m) => m.EventsPageComponent),
      },
      {
        path: 'devfest/schedule',
        canActivate: [latestDevfestGuard],
        loadComponent: () =>
          import('./pages/events/events-page.component').then((m) => m.EventsPageComponent),
      },
      {
        path: 'devfest/tickets',
        canActivate: [latestDevfestGuard],
        loadComponent: () =>
          import('./pages/events/events-page.component').then((m) => m.EventsPageComponent),
      },
      {
        path: 'devfest/:year',
        canActivate: [devfestYearGuard],
        loadComponent: () =>
          import('./pages/events/events-page.component').then((m) => m.EventsPageComponent),
      },
      {
        path: 'm/:moduleId',
        loadComponent: () =>
          import('./pages/module-page/module-page.component').then((m) => m.ModulePageComponent),
        resolve: { data: modulePageResolver },
      },
      {
        path: ':modulePath',
        canMatch: [contentPageMatch],
        loadComponent: () =>
          import('./pages/module-page/module-page.component').then((m) => m.ModulePageComponent),
        resolve: { data: modulePageResolver },
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
