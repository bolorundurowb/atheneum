import { ApplicationRef, provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { beforeEach, describe, expect, it } from 'vitest';
import { TabsPage } from './tabs.page';
import { BookService, NotificationService } from '../services';

describe('ISBN lookup modal', () => {
  let resolveLookup: (value: { source: string }) => void;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        provideZoneChangeDetection(),
        provideIonicAngular(),
        provideRouter([]),
        {
          provide: BookService,
          useValue: {
            createByIsbn: () => new Promise<{ source: string }>((resolve) => {
              resolveLookup = resolve;
            })
          }
        },
        {
          provide: NotificationService,
          useValue: {
            error: async () => undefined,
            success: async () => undefined,
            warn: async () => undefined,
            info: async () => undefined
          }
        }
      ]
    });
  });

  it('closes the lookup modal after a successful ISBN search', async () => {
    const fixture = TestBed.createComponent(TabsPage);
    fixture.detectChanges();
    await fixture.whenStable();

    fixture.componentInstance.isbnPayload.isbn = '9780547928227';
    const lookup = fixture.componentInstance.addByIsbn();
    TestBed.inject(ApplicationRef).tick();

    const modal = (fixture.nativeElement as HTMLElement).querySelector('#isbn-lookup-modal') as { isOpen?: boolean } | null;
    expect(fixture.componentInstance.isLookingUpIsbn).toBe(true);
    expect(modal?.isOpen).toBe(true);

    resolveLookup({ source: 'Open Library' });
    await lookup;
    TestBed.inject(ApplicationRef).tick();

    expect(fixture.componentInstance.isLookingUpIsbn).toBe(false);
    expect(modal?.isOpen).toBe(false);
  });
});
