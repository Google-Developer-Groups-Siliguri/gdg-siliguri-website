import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { startWith, switchMap } from 'rxjs';
import { SiteContentService } from 'src/app/services/site-content.service';
import { RevealDirective } from 'src/app/motion/reveal.directive';
import { ScrollWeightDirective } from 'src/app/motion/scroll-weight.directive';
import { SeoService } from 'src/app/services/seo.service';
import { DEFAULT_JOIN_URL, isRegistrationOpen, splitEventRows } from 'src/app/shared/content';
import { ik } from 'src/app/shared/image';
import { EventRow, EventsView } from 'src/app/shared/view-models';

type Filter = 'All' | 'Upcoming' | 'Past';

const FILTERS: Filter[] = ['All', 'Upcoming', 'Past'];
const ALL_TYPES = '';

@Component({
  selector: 'app-events-page',
  imports: [RevealDirective, RouterLink, ScrollWeightDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main
      class="wrap flex flex-col gap-[clamp(56px,7vw,96px)] pb-10 pt-[clamp(40px,7vw,88px)]"
    >
      <div class="flex flex-col gap-6">
        <div class="flex flex-wrap items-end justify-between gap-7">
          <h1 appScrollWeight appReveal="0" class="display-lg">
            Every<br /><b class="font-black text-pri">event</b>
          </h1>
          @if (showPast()) {
          <div appReveal="1" role="group" aria-label="Filter events by time" class="flex gap-1">
            @for (f of filters; track f; let first = $first, last = $last) {
              @let on = filter() === f;
              <button
                type="button"
                (click)="filter.set(f)"
                [attr.aria-pressed]="on"
                class="h-[52px] cursor-pointer border-0 px-[22px] font-manrope text-[15px] font-bold transition-[border-radius,background-color,color] duration-[500ms,400ms,400ms] ease-emph"
                [style.border-radius]="
                  on ? '26px' : first ? '26px 8px 8px 26px' : last ? '8px 26px 26px 8px' : '8px'
                "
                [style.background]="on ? 'var(--pri)' : 'var(--srf-3)'"
                [style.color]="on ? 'var(--on-pri)' : 'var(--on-srf)'"
              >
                {{ f }}
              </button>
            }
          </div>
          }
        </div>
        @if (types().length > 1) {
          <div appReveal="2" role="group" aria-label="Filter events by type" class="flex flex-wrap gap-2">
            @for (t of typeOptions(); track t.value) {
              @let on = type() === t.value;
              <button
                type="button"
                (click)="type.set(t.value)"
                [attr.aria-pressed]="on"
                class="h-9 cursor-pointer rounded-[18px] border border-solid px-4 font-manrope text-[13px] font-bold transition-colors duration-300"
                [class]="on ? 'border-transparent bg-sec-c text-on-sec-c' : 'border-out bg-transparent text-on-srf'"
              >
                {{ t.label }}
              </button>
            }
          </div>
        }
      </div>

      @if (filter() !== 'Past') {
        <section class="flex flex-col gap-5" aria-label="Upcoming events">
          <span class="eyebrow">UPCOMING</span>
          @for (e of upcomingFlagships(); track e.id; let i = $index) {
            <div
              [appReveal]="i"
              class="t-lift relative flex flex-wrap items-center gap-x-7 gap-y-4 rounded-[40px] bg-pri-c p-[clamp(20px,3vw,28px)] text-on-pri-c hover:shadow-[0_24px_40px_-24px_rgba(0,0,0,.5)] hover:[translate:0_-4px]"
            >
              <div class="flex w-[140px] items-baseline gap-2.5">
                <b class="font-manrope text-[64px] font-black leading-[.8] tracking-[-.06em]">{{
                  e.day
                }}</b
                ><span class="font-manrope text-[13px] font-extrabold tracking-[.16em]">{{
                  e.mon
                }}</span>
              </div>
              <div class="flex min-w-0 flex-[1_1_280px] flex-col gap-1.5">
                <a
                  [routerLink]="e.path"
                  class="font-urbanist text-[clamp(22px,2.4vw,30px)] font-extrabold leading-[1.1] text-on-pri-c no-underline after:absolute after:inset-0 hover:text-on-pri-c"
                  >{{ e.title }}</a
                >
                <span class="font-manrope text-sm font-medium"
                  >{{ e.typeLabel }} · {{ e.where || 'Venue to be announced' }}</span
                >
              </div>
              <span
                class="ms grid h-[52px] w-[52px] place-items-center rounded-[26px] bg-pri text-2xl text-on-pri"
                aria-hidden="true"
                >arrow_forward</span
              >
            </div>
          }
          <div class="flex flex-col">
            @for (m of upcomingOthers(); track m.id; let i = $index) {
              <div
                [appReveal]="i"
                class="relative flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-solid border-out-v px-2 py-6 transition-[translate] duration-[600ms] ease-bounce hover:[translate:12px_0]"
              >
                <div class="flex w-[140px] items-baseline gap-2.5">
                  <b class="font-manrope text-[64px] font-black leading-[.8] tracking-[-.06em]">{{
                    m.day
                  }}</b
                  ><span class="font-manrope text-[13px] font-extrabold tracking-[.16em] text-pri">{{
                    m.mon
                  }}</span>
                </div>
                <div class="flex min-w-0 flex-[1_1_280px] flex-col gap-1.5">
                  @if (m.path) {
                    <a
                      [routerLink]="m.path"
                      class="font-urbanist text-[clamp(20px,2.2vw,26px)] font-bold leading-[1.15] tracking-[-.01em] text-on-srf no-underline after:absolute after:inset-0 hover:text-on-srf"
                      >{{ m.title }}</a
                    >
                  } @else {
                    <b
                      class="font-urbanist text-[clamp(20px,2.2vw,26px)] font-bold leading-[1.15] tracking-[-.01em]"
                      >{{ m.title }}</b
                    >
                  }
                  @if (m.where) {
                    <span class="font-manrope text-sm font-medium text-on-srf-v">{{ m.where }}</span>
                  }
                </div>
                <span
                  class="grid h-9 place-items-center rounded-[18px] bg-sec-c px-4 font-manrope text-[13px] font-bold text-on-sec-c"
                  >{{ m.tag }}</span
                >
                @if (isOpen(m)) {
                  <a
                    [href]="m.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="relative z-[1] flex h-9 items-center gap-1 rounded-[18px] bg-pri px-4 font-manrope text-[13px] font-bold text-on-pri no-underline hover:text-on-pri"
                    >Register<span class="ms text-lg" aria-hidden="true">arrow_outward</span></a
                  >
                }
              </div>
            }
            @if (!upcomingFlagships().length && !upcomingOthers().length) {
              <p
                class="m-0 border-t border-solid border-out-v px-2 py-6 font-manrope text-[15px] font-medium text-on-srf-v"
              >
                More events are on the way.
                <a [href]="joinUrl()">Join the community</a> to hear about them first.
              </p>
            }
          </div>
        </section>
      }

      @if (filter() !== 'Upcoming' && showPast()) {
        <section class="flex flex-col gap-5" aria-label="Past events">
          <span class="eyebrow">PAST EVENTS</span>
          <div class="flex flex-col">
            @for (m of earlier(); track m.id; let i = $index) {
              <div
                [appReveal]="i"
                class="relative flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-solid border-out-v px-2 py-6"
              >
                <div class="flex w-[140px] items-baseline gap-2.5">
                  <b
                    class="font-manrope text-[64px] font-black leading-[.8] tracking-[-.06em] text-on-srf-v"
                    >{{ m.day }}</b
                  ><span class="font-manrope text-[13px] font-extrabold tracking-[.16em]"
                    >{{ m.mon }} {{ m.year }}</span
                  >
                </div>
                @if (m.path) {
                  <a
                    [routerLink]="m.path"
                    class="min-w-0 flex-[1_1_280px] font-urbanist text-[clamp(20px,2.2vw,26px)] font-bold leading-[1.15] tracking-[-.01em] text-on-srf no-underline after:absolute after:inset-0 hover:text-on-srf"
                    >{{ m.title }}</a
                  >
                } @else {
                  <b
                    class="min-w-0 flex-[1_1_280px] font-urbanist text-[clamp(20px,2.2vw,26px)] font-bold leading-[1.15] tracking-[-.01em]"
                    >{{ m.title }}</b
                  >
                }
                <span
                  class="grid h-9 place-items-center rounded-[18px] border border-solid border-out px-4 font-manrope text-[13px] font-bold"
                  [class.bg-pri-c]="m.flagship"
                  >{{ m.tag }}</span
                >
              </div>
            } @empty {
              <p class="m-0 font-manrope text-[15px] font-medium text-on-srf-v">
                Past events will show up here.
              </p>
            }
          </div>
        </section>
      }
    </main>
  `,
})
export class EventsPageComponent {
  protected readonly filters = FILTERS;
  protected readonly filter = signal<Filter>('All');
  protected readonly type = signal(ALL_TYPES);

  private readonly content = inject(SiteContentService);
  private readonly view = toSignal(
    inject(ActivatedRoute).data.pipe(
      switchMap((data) => this.content.events().pipe(startWith(data['data'] as EventsView)))
    )
  );

  protected readonly joinUrl = computed(() => this.view()?.site.joinUrl || DEFAULT_JOIN_URL);
  protected readonly showPast = computed(() => this.view()?.showPast ?? true);

  private readonly now = signal(Date.now());
  private readonly rows = computed(() => {
    const type = this.type();
    const rows = this.view()?.events ?? [];
    return type === ALL_TYPES ? rows : rows.filter((row) => row.type === type);
  });
  private readonly split = computed(() => splitEventRows(this.rows(), this.now()));

  protected readonly types = computed(() => [
    ...new Map((this.view()?.events ?? []).map((row) => [row.type, row.typeLabel])).entries(),
  ]);
  protected readonly typeOptions = computed(() => [
    { value: ALL_TYPES, label: 'All types' },
    ...this.types().map(([value, label]) => ({ value, label })),
  ]);
  protected readonly upcomingFlagships = computed(() => this.split().upcoming.filter((e) => e.flagship));
  protected readonly upcomingOthers = computed(() => this.split().upcoming.filter((e) => !e.flagship));
  protected readonly earlier = computed(() => this.split().earlier);

  protected isOpen(row: EventRow): boolean {
    return isRegistrationOpen(row, this.now());
  }

  constructor() {
    afterNextRender(() => this.now.set(Date.now()));
    const seo = inject(SeoService);
    effect(() => {
      const next = this.split().upcoming.find((e) => !!e.cover);
      seo.update({
        title: 'Events · GDG Siliguri',
        description:
          'DevFest, I/O Extended, meetups and workshops: every upcoming and past GDG Siliguri event.',
        path: '/events',
        image: next ? ik(next.cover, { w: 1200, h: 630 }) : '',
      });
    });
  }
}
