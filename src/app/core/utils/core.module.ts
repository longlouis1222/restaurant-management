import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import vi from '@angular/common/locales/vi';
import {
  DEFAULT_CURRENCY_CODE,
  LOCALE_ID,
  NgModule,
  Optional,
  SkipSelf,
} from '@angular/core';
import { enUS, vi as viVN } from 'date-fns/locale';
import { NzConfig, NZ_CONFIG } from 'ng-zorro-antd/core/config';
import { en_US, NZ_DATE_LOCALE, NZ_I18N, vi_VN } from 'ng-zorro-antd/i18n';

registerLocaleData(vi);
registerLocaleData(en);

const ngZorroConfig: NzConfig = {
  notification: { nzTop: 60 },
};

@NgModule({
  imports: [],
  providers: [
    {
      provide: NZ_I18N,
      useFactory: (localId: string) => {
        switch (localId) {
          case 'vi':
            return vi_VN;
          case 'en':
            return en_US;
          default:
            return vi_VN;
        }
      },
      deps: [LOCALE_ID],
    },
    {
      provide: NZ_DATE_LOCALE,
      useFactory: (localId: string) => {
        switch (localId) {
          case 'vi':
            return viVN;
          case 'en':
            return enUS;
          default:
            return viVN;
        }
      },
      deps: [LOCALE_ID],
    },
    { provide: NZ_CONFIG, useValue: ngZorroConfig },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'VND' },
  ],
  declarations: [],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule?: CoreModule) {
    // Do not allow multiple injections
    if (parentModule) {
      throw new Error(
        'CoreModule has already been loaded. Import this module in the AppModule only.'
      );
    }
  }
}
