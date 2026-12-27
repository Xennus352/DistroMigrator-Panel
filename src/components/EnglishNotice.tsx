import { Link } from 'react-router'

import { useLang } from '../lib/i18n'

/**
 * Shown on pages whose body is still English while the chrome is translated.
 * The language toggle should not promise copy that is not there yet.
 */
export function EnglishNotice() {
  const { lang } = useLang()
  if (lang !== 'my') return null
  return (
    <div className="mb-8 rounded-[var(--radius-md)] border-2 border-accent/40 bg-accent-soft px-4 py-3 text-[0.875rem] leading-relaxed text-ink-2">
      <strong className="text-ink">မှတ်ချက် —</strong> ဒီစာမျက်နှာရဲ့ အကြောင်းအရာကို အင်္ဂလိပ်လို ရေးထားပါတယ်။ တစ်ခုလုံး
      လုပ်ငန်းစဉ်ကို{' '}
      <Link to="/walkthrough" className="ink-link font-semibold">
        လမ်းညွှန်
      </Link>{' '}
      မှာ မြန်မာလို ဖတ်နိုင်ပြီး မေးလေ့ရှိတာတွေကို{' '}
      <Link to="/faq" className="ink-link font-semibold">
        FAQ
      </Link>{' '}
      မှာ ဖြေထားပါတယ်။
    </div>
  )
}
