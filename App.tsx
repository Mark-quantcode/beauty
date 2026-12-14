/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PhoneApp } from './components/PhoneApp';
import { WebLanding } from './components/WebLanding';
import { useBeautyStore } from './hooks/useBeautyStore';

export default function App() {
  const store = useBeautyStore();

  return (
    <>
      <WebLanding store={store} />

      {store.fullAppOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#181517]/70 backdrop-blur-sm flex items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Nywele & Ngozi Interactive Mobile App"
        >
          <div className="w-full h-full sm:w-[410px] sm:h-[780px] sm:max-h-[92vh] sm:rounded-[32px] overflow-hidden shadow-2xl border border-[#E6DFDA] bg-[#FAF8F6]">
            <PhoneApp
              store={store}
              isFullScreen
              onCloseFullScreen={() => store.setFullAppOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
