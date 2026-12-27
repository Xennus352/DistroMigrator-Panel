/* Copy for the two site languages. Technical identifiers stay in Latin script. */

export const homeCopy = {
  en: {
    eyebrow: 'Windows + Linux · Markdown backups',
    titleA: 'Move your desktop apps',
    titleB: 'between Windows and Linux.',
    support:
      'DistroMigrator reads the packages installed on one machine, writes them into a Markdown backup you can open and edit, and shows which of them the next machine can install. The file stays on your computer until you move it.',
    primary: 'Download DistroMigrator',
    secondary: 'Read the walkthrough',
    note: 'An app only moves if the target system has a package for it. Read the plan before you install anything.',
    stats: [
      { value: '11', label: 'package managers' },
      { value: '1', label: 'Markdown backup' },
      { value: '0', label: 'accounts' },
    ],
    demoKicker: 'Sample migration',
    demoTitle: 'Windows to Linux, one stage at a time',
    demoSource: 'Windows 11',
    demoTarget: 'Ubuntu 24.04',
    demoStages: ['Scan', 'Export .md', 'Review', 'Install'],
    demoRun: 'Run the demo',
    demoNext: 'Next step',
    demoReplay: 'Replay',
    demoIdle: 'Ready.',
    demoStatus: [
      'Ready.',
      'Reading the WinGet, Scoop and Chocolatey inventories.',
      'Writing packages and the files you picked into one document.',
      '41 of 48 packages have a target. The other seven stay unselected until you look at them.',
      'Nothing installs until you approve the plan.',
    ],
    demoFile: 'distromigrator-backup.md',
    demoStats: ['packages scanned', 'config files', 'mapped', 'ready'],
    demoHint: 'Click a station or drag the crate. This is a preview; it does not scan your machine.',
    demoCrate: 'Move the backup crate',
    demoStamp: 'Stamp the test sheet',
    demoSheet: 'Test run',
    demoNotYet: 'Not yet — {n} stages to go',
    featuresTitle: 'Small tool, clear limits',
    features: [
      {
        to: '/docs/scan-and-export',
        title: 'An inventory you can read',
        body: 'Packages, toolchains and the config files you choose, gathered into one plain document instead of a database you cannot inspect.',
      },
      {
        to: '/docs/backup-format',
        title: 'Markdown first',
        body: 'Sections you can read and versioned JSON the app can import. You own the file and decide where it goes.',
      },
      {
        to: '/docs/import-and-restore',
        title: 'You approve every install',
        body: 'Mappings and the install plan are listed before anything runs. Names the app cannot match stay unselected.',
      },
    ],
    compatTitle: 'What it can read',
    compatBody: 'The native managers on both systems, plus the cross-distro stores. What is available still depends on the machine in front of you.',
    compatCta: 'Full compatibility',
    docsTitle: 'Start here',
    docsIntro: 'Short guides in the order most people need them.',
    docsCards: [
      { to: '/walkthrough', label: 'The whole migration', body: 'Ten steps, from the compatibility check to reviewing what was restored.' },
      { to: '/docs/installation/linux', label: 'Install the app', body: 'Pick the package for your system and check what it needs.' },
      { to: '/docs/scan-and-export', label: 'Scan and export', body: 'Build a readable inventory and select configuration files.' },
      { to: '/docs/import-and-restore', label: 'Import and restore', body: 'Review the mappings, warnings and install plan before anything runs.' },
      { to: '/docs/troubleshooting', label: 'When something breaks', body: 'WinGet timeouts, rejected backups and uninstall repair, in the order to try them.' },
    ],
    finalTitle: 'A backup you can read before you move.',
    finalBody: 'Nothing is uploaded and nothing is cloned. No installer runs until you review it.',
    finalCta: 'Open the downloads',
  },
  my: {
    eyebrow: 'Windows + Linux · Markdown backup',
    titleA: 'သင့် desktop app တွေကို',
    titleB: 'Windows နဲ့ Linux ကြား အလွယ်တကူ ပြောင်းရွှေ့ပါ။',
    support:
      'ဒီစက်ထဲက package တွေကို scan လုပ်ပြီး ဖတ်ရလွယ်တဲ့ Markdown backup တစ်ခု ထုတ်ပါ။ နောက်စက်တစ်ခုမှာ ဘယ် app တွေ ပြန်ထည့်လို့ရမလဲဆိုတာကို မတိုင်ခင် ကိုယ်တိုင် စစ်ကြည့်ပါ။ ဖိုင်ကို သင်ကိုယ်တိုင် ရွှေ့မလုပ်မချင်း ဘာမှ ဘယ်ကိုမှ မသွားပါဘူး။',
    primary: 'DistroMigrator ကို ဒေါင်းလုဒ်လုပ်ရန်',
    secondary: 'လမ်းညွှန် ဖတ်ရန်',
    note: 'OS တစ်ခုကနေ တစ်ခုကို ထည့်လို့ရမလားဆိုတာ ရနိုင်တဲ့ package တွေအပေါ် မူတည်ပါတယ်။ migration plan တိုင်းကို ကိုယ်တိုင် ပြန်စစ်ပါ။',
    stats: [
      { value: '11', label: 'package manager' },
      { value: '1', label: 'Markdown ဖိုင်' },
      { value: '0', label: 'အကောင့်' },
    ],
    demoKicker: 'တိုက်ရိုက် migration နမူနာ',
    demoTitle: 'Windows ကနေ Linux ကို အဆင့်လိုက်',
    demoSource: 'Windows 11',
    demoTarget: 'Ubuntu 24.04',
    demoStages: ['Scan', 'Export .md', 'စစ်ဆေးရန်', 'Install'],
    demoRun: 'နမူနာ run ကြည့်ရန်',
    demoNext: 'နောက်တစ်ဆင့်',
    demoReplay: 'ပြန်စမ်းရန်',
    demoIdle: 'အဆင်သင့်ရှိပါတယ်။',
    demoStatus: [
      'အဆင်သင့်ရှိပါတယ်။',
      'WinGet၊ Scoop နဲ့ Chocolatey ထဲက package တွေကို ဖတ်နေပါတယ်…',
      'package တွေနဲ့ သင်ရွေးထားတဲ့ config ဖိုင်တွေကို စာတမ်းတစ်ခုထဲ ရေးနေပါတယ်…',
      'package ၄၈ ခုထဲက ၄၁ ခုအတွက် ပစ်မှတ် ရှိပါတယ်။ ကျန်တာကို သင်စစ်ဖို့ ရွေးမထားဘဲ ချန်ထားပါတယ်။',
      'သင်အတည်ပြုမလုပ်မချင်း ဘာမှ install မလုပ်ပါဘူး။',
    ],
    demoFile: 'distromigrator-backup.md',
    demoStats: ['package scan', 'config ဖိုင်', 'mapping ရ', 'အဆင်သင့်'],
    demoHint: 'အဆင့်တစ်ခုကို နှိပ်ပါ၊ ဒါမှမဟုတ် crate ကို ဆွဲရွှေ့ပါ။ ဒါက နမူနာပြချက်ပါ၊ တကယ့် scan မဟုတ်ပါဘူး။',
    demoCrate: 'backup crate ကို ရွှေ့ရန်',
    demoStamp: 'test sheet ကို တံဆိပ်ရိုက်ရန်',
    demoSheet: 'Test run',
    demoNotYet: 'အခုမရသေးပါ — အဆင့် {n} ကျန်ပါသေးတယ်',
    featuresTitle: 'သေးပေမယ့် ရှင်းလင်းတဲ့ ကိရိယာ',
    features: [
      {
        to: '/docs/scan-and-export',
        title: 'ဖတ်ရလွယ်တဲ့ စာရင်း',
        body: 'package တွေ၊ ရှာတွေ့တဲ့ toolchain တွေ၊ သင်ရွေးထားတဲ့ config ဖိုင်တွေကို စာတမ်းတစ်ခုတည်းမှာ စုထားပါတယ်။ ကိုယ်တိုင် မကြည့်နိုင်တဲ့ database မဟုတ်ပါဘူး။',
      },
      {
        to: '/docs/backup-format',
        title: 'Markdown ကို အခြေခံ',
        body: 'လူဖတ်ရလွယ်တဲ့ အပိုင်းတွေ၊ app အတွက် version ပါတဲ့ JSON တွေ။ backup က သင့်ဆီမှာပဲ ရှိပြီး ဘယ်ကို ပို့မလဲဆိုတာ သင်ပဲ ဆုံးဖြတ်ပါတယ်။',
      },
      {
        to: '/docs/import-and-restore',
        title: 'Install တိုင်း သင်အတည်ပြု',
        body: 'ဘာတွေ run မယ်ဆိုတာ မတိုင်ခင် mapping နဲ့ install plan ကို ပြပါတယ်။ မသိတဲ့ package တွေကို သင်ကြည့်ပြီးမှ ရွေးနိုင်အောင် ချန်ထားပါတယ်။',
      },
    ],
    compatTitle: 'ဘာတွေ ဖတ်နိုင်လဲ',
    compatBody: 'နှစ်ဖက်လုံးမှာ native package manager တွေ၊ ပြီးတော့ cross-distro store တွေ။ ရနိုင်မှုက စက်ပေါ်မူတည်ပါသေးတယ်။',
    compatCta: 'အပြည့်အစုံ ကြည့်ရန်',
    docsTitle: 'ဒီကနေ စပါ',
    docsIntro: 'လူအများစု လိုအပ်တဲ့အစဉ်အတိုင်း အတိုချုံး လမ်းညွှန်တွေ။',
    docsCards: [
      { to: '/walkthrough', label: 'တစ်ခုလုံး တစ်ဆင့်ချင်း', body: 'ကိုက်ညီမှု စစ်တာကနေ ဘာတွေ ပြန်ရလာလဲ စစ်တာအထိ အဆင့် ဆယ်ဆင့်။' },
      { to: '/docs/installation/linux', label: 'App ကို ထည့်ရန်', body: 'သင့် OS အတွက် package ကို ရွေးပြီး လိုအပ်ချက်တွေ စစ်ပါ။' },
      { to: '/docs/scan-and-export', label: 'Scan နဲ့ export', body: 'ဖတ်ရလွယ်တဲ့ စာရင်းတစ်ခု ဖန်တီးပြီး config ဖိုင်တွေ ရွေးပါ။' },
      { to: '/docs/import-and-restore', label: 'Import နဲ့ ပြန်ထည့်ခြင်း', body: 'Mapping၊ သတိပေးချက်နဲ့ install plan ကို မတိုင်ခင် စစ်ပါ။' },
      { to: '/docs/troubleshooting', label: 'တစ်ခုခု မအလုပ်လုပ်ရင်', body: 'WinGet timeout၊ ပယ်ခံရတဲ့ backup နဲ့ uninstall ပြန်ပြင်နည်း။' },
    ],
    finalTitle: 'မရွှေ့ခင် ကိုယ်တိုင်စစ်ကြည့်နိုင်တဲ့ backup တစ်ခု။',
    finalBody: 'ဘာမှ upload မလုပ်ဘူး၊ ဘာမှ clone မလုပ်ဘူး၊ သင်မစစ်မချင်း installer တစ်ခုမှ မ run ဘူး။',
    finalCta: 'ဒေါင်းလုဒ်များ ဖွင့်ရန်',
  },
} as const

export type HomeCopy = (typeof homeCopy)['en']

export const pageMeta = {
  faq: {
    en: { title: 'Questions people ask', intro: 'Short answers, and a link to the guide that covers each one in full.' },
    my: { title: 'လူတွေ တကယ်မေးတဲ့ မေးခွန်းတွေ', intro: 'အတိုချုံး အဖြေတွေ၊ တစ်ခုချင်းစီ အတွက် အပြည့်အစုံ ရှင်းထားတဲ့ လမ်းညွှန်ကို ချိတ်ထားပါတယ်။ ကြော်ငြာစကား မပါပါဘူး။' },
  },
  compatibility: {
    en: {
      title: 'What can move, and what cannot',
      intro: 'Scanner support, package format, app availability and runtime testing are four separate questions. They stay separate here.',
    },
    my: {
      title: 'ဘာတွေ ရွှေ့လို့ရလဲ၊ ဘာတွေ မရလဲ',
      intro: 'scanner ပံ့ပိုးမှု၊ package ပုံစံ၊ app ရနိုင်မှုနဲ့ တကယ် run စမ်းထားမှု — ဒါတွေက မေးခွန်း လေးခု သီးခြားပါ။ ဒီစာမျက်နှာက အဲဒါကို တမင်ခွဲပြထားပါတယ်။',
    },
  },
  downloads: {
    en: {
      title: 'Downloads',
      intro: 'Installers for Windows and Linux, each shown with its real status. There are no placeholder links on this page.',
    },
    my: {
      title: 'ဒေါင်းလုဒ်များ',
      intro: 'Windows နဲ့ Linux အတွက် installer တွေ။ artifact တိုင်းကို တကယ့်အခြေအနေနဲ့ ပြထားပါတယ် — ဒီမှာ placeholder link မရှိပါဘူး။',
    },
  },
  changelog: {
    en: { title: 'Changelog', intro: 'What was checked in each build, with development builds marked as such.' },
    my: { title: 'ပြောင်းလဲမှု မှတ်တမ်း', intro: 'အတည်ပြုထားတဲ့ release note တွေ၊ သီးခြားခွဲထားတဲ့ development build note တွေ။' },
  },
  license: {
    en: { title: 'License', intro: 'DistroMigrator ships under the MIT license in its repository.' },
    my: { title: 'လိုင်စင်', intro: 'DistroMigrator ကို repository မှာ သတ်မှတ်ထားတဲ့ MIT လိုင်စင်အောက်မှာ ဖြန့်ဝေထားပါတယ်။' },
  },
  docs: {
    en: { title: 'Guides', intro: 'Grouped by stage: install the app, move a machine, understand the backup, recover when something goes wrong.' },
    my: { title: 'လမ်းညွှန်များ', intro: 'အဆင့်အလိုက် စုထားတဲ့ လမ်းညွှန်တွေ — app ထည့်ခြင်း၊ စက်တစ်ခု ရွှေ့ခြင်း၊ backup ကို နားလည်ခြင်း၊ ပြဿနာတက်ရင် ပြန်ကုခြင်း။' },
  },
} as const

export const faqGroupMy: Record<string, string> = {
  'getting-started': 'စတင်အသုံးပြုသူများအတွက်',
  installation: 'Install လုပ်ခြင်းနှင့် လက်မှတ်',
  compatibility: 'ကိုက်ညီမှု',
  backups: 'Backup နှင့် ဖိုင်ပုံစံ',
  troubleshooting: 'ပြဿနာဖြေရှင်းခြင်း',
}

export const faqMy: Record<string, { q: string; a: string }> = {
  'moves-apps': {
    q: 'ပရိုဂရမ်တွေကို အလိုအလျောက် ရွှေ့ပေးလား?',
    a: 'မဟုတ်ပါဘူး။ package တွေနဲ့ သင်ရွေးထားတဲ့ config ဖိုင်တွေကို စာရင်းပြုစုပြီး၊ သင်ရွေးတဲ့ package တွေကို ပစ်မှတ်စက်ရဲ့ package manager ကနေ install လုပ်ခိုင်းတာပါ။ app ရဲ့ binary၊ license နဲ့ OS တစ်ခုလုံးကို ကူးချတာ မဟုတ်ပါဘူး။',
  },
  account: {
    q: 'အကောင့် လိုလား၊ ကျွန်တော့်စာရင်း တင်သွားလား?',
    a: 'အကောင့် မလိုပါဘူး၊ တင်တာလည်း မရှိပါဘူး။ scan နဲ့ export က သင့်စက်ပေါ်မှာပဲ လုပ်ပြီး Markdown ဖိုင်ကို သင်ကိုယ်တိုင် ရွှေ့ပါတယ်။ ဒီဝဘ်ဆိုက်က သင့်စာရင်းကို မမြင်ပါဘူး။',
  },
  'both-machines': {
    q: 'စက်နှစ်လုံးလုံးမှာ app လိုလား?',
    a: 'အပြည့်အစုံ ရွှေ့ချင်ရင် လိုပါတယ်။ မူရင်းစက်မှာ scan လုပ်ပြီး export လုပ်ကာ ပစ်မှတ်စက်မှာ import လုပ်ပြီး ပြန်စစ်ပါ။ backup ကို ဝဘ်ဆိုက်ထဲ import လုပ်လို့ မရပါဘူး။',
  },
  directions: {
    q: 'Windows ကနေ Linux ကို၊ Linux ကနေ Windows ကို ရွှေ့လို့ရလား?',
    a: 'mapping ရှိပြီး ပစ်မှတ်မှာ package ရနိုင်တဲ့ app တွေအတွက် နှစ်ဖက်လုံး ရပါတယ်။ ကိုက်ညီတဲ့ app တွေက အားလုံးမဟုတ်ဘဲ တစ်စိတ်တစ်ပိုင်းပါ။',
  },
  'windows-warning': {
    q: 'Windows က installer အတွက် သတိပေးရတာ ဘာလဲ?',
    a: '0.1.0 installer မှာ signature မရှိသေးလို့ပါ။ SmartScreen ဒါမှမဟုတ် unknown publisher သတိပေးချက် ပေါ်နိုင်ပါတယ်။ ဒါက signed public release မဟုတ်သေးပါဘူး။ သတိပေးချက် ကျော်ဖို့ Windows လုံခြုံရေးကို ပိတ်မထားပါနဲ့။',
  },
  'other-platforms': {
    q: 'macOS၊ ARM ဒါမှမဟုတ် 32-bit build ရှိလား?',
    a: 'လက်ရှိ Linux x64 DEB နဲ့ RPM development build များကို ရယူနိုင်ပါတယ်။ Windows နဲ့ AppImage download များကို စောင့်ဆိုင်းနေဆဲ ဖြစ်ပြီး macOS၊ ARM၊ 32-bit build မရှိသေးပါ။',
  },
  'uninstall-windows': {
    q: 'Windows မှာ ဘယ်လို ဖြုတ်ရမလဲ?',
    a: 'app ဖွင့်၊ Settings သွား၊ Uninstall DistroMigrator ရွေးပြီး အတည်ပြုပါ။ Windows က installer ရဲ့ uninstaller ကို run ပါလိမ့်မယ်။ uninstaller စပြီးရင် app ပိတ်သွားပါမယ်။ in-app confirmation ကို cancel လုပ်ရင် app ပွင့်နေပါမယ်။',
  },
  'uninstall-linux': {
    q: 'Linux မှာ ဘယ်လို ဖြုတ်ရမလဲ?',
    a: 'Software Center ဖွင့်ပြီး DistroMigrator ကို ရှာကာ Remove ရွေးပါ။ AppImage သုံးခဲ့ရင် ဖိုင်ကို ဖျက်လိုက်ရုံပါ။ backup ဖိုင်တွေ မဖျက်ပါဘူး။',
  },
  'every-app': {
    q: 'app အားလုံး ရွှေ့လို့ရမလား?',
    a: 'မရပါဘူး။ ပစ်မှတ် OS မှာ package မရှိ၊ နာမည်မတူ၊ ဒါမှမဟုတ် တခြား store မှာပဲ ရနိုင်တာတွေ ရှိပါတယ်။ မသိတဲ့ mapping တွေကို ရွေးမထားဘဲ သင်ဆုံးဖြတ်နိုင်အောင် ချန်ထားပါတယ်။',
  },
  managers: {
    q: 'ဘယ် package manager တွေ ပံ့ပိုးလဲ?',
    a: 'WinGet၊ Scoop၊ Chocolatey၊ APT၊ Pacman (AUR helper အပါ)၊ DNF၊ Zypper၊ apk၊ Flatpak၊ Snap နဲ့ Homebrew — စက်ပေါ်မူတည်ပါတယ်။ အသေးစိတ်ကို compatibility စာမျက်နှာမှာ ကြည့်ပါ။',
  },
  nixos: {
    q: 'NixOS၊ Gentoo၊ Void၊ Slackware ကို ပံ့ပိုးလား?',
    a: 'အခုအချိန်မှာ မပံ့ပိုးသေးပါဘူး။ အဲဒီ system တွေအတွက် native scanner ဒါမှမဟုတ် installer မရှိပါဘူး။ တခြားနေရာမှာ manager ကို ရှာတွေ့နိုင်တာက အဲဒီ system တွေအတွက် support ဖြစ်လာတာ မဟုတ်ပါဘူး။',
  },
  'runtime-versions': {
    q: 'runtime version တွေ အတိအကျ ပြန်ဖြစ်လား?',
    a: 'မဖြစ်ပါဘူး။ ရှာတွေ့တဲ့ toolchain တွေကို backup မှာ မှတ်ထားပေမယ့် OS တစ်ခုနဲ့တစ်ခု version တူအောင် အလိုအလျောက် မလုပ်ပေးပါဘူး။ project တစ်ခုက version အတိအကျ လိုရင် ကိုယ်တိုင် install လုပ်ပြီး pin လုပ်ပါ။',
  },
  'what-is-in-backup': {
    q: 'Markdown backup ထဲမှာ ဘာတွေ ပါလဲ?',
    a: 'system package တွေ၊ ရှာတွေ့တဲ့ toolchain တွေ၊ သင်ရွေးထားတဲ့ config ဖိုင်တွေကို လူဖတ်ရလွယ်တဲ့ အပိုင်းတွေနဲ့ ပြထားပါတယ်။ import အတွက် metadata၊ packages၊ tools၊ dotfiles ဆိုတဲ့ JSON block လေးခု ပါပါတယ်။',
  },
  'edit-backup': {
    q: 'backup ကို ကိုယ်တိုင် ပြင်လို့ရလား?',
    a: 'ရပါတယ်၊ ဒါပေမယ့် import အတွက် အရေးကြီးတာက JSON block တွေပါ။ marker comment လေးခုနဲ့ မှန်ကန်တဲ့ JSON ကို မဖျက်ပါနဲ့။ လူဖတ်တဲ့ ခေါင်းစဉ်တွေကို ပြင်ရုံနဲ့ ဘာတွေ ပြန်ထည့်မယ်ဆိုတာ မပြောင်းပါဘူး။',
  },
  'size-limits': {
    q: 'config ဖိုင်တစ်ခု backup ထဲ မပါရတာ ဘာလဲ?',
    a: 'config ဖိုင်တစ်ခုက 2 MiB ကျော်ရင် ကျော်သွားပါတယ်။ import ဖိုင်က 16 MiB အထိ ရပါတယ်။ log အကြီးကြီးတွေ၊ cache နဲ့ generated ဖိုင်တွေက backup အတွက် မသင့်တော်ပါဘူး။',
  },
  privacy: {
    q: 'backup ကို မျှဝေလို့ လုံခြုံလား?',
    a: 'ကိုယ်ပိုင်အဖြစ်ပဲ ထားပါ။ config ဖိုင်တွေထဲမှာ token၊ key နဲ့ ကိုယ်ရေးကိုယ်တာ path တွေ ပါနိုင်ပါတယ်။ တကယ့် backup ကို issue မှာ တင်တာ၊ chat မှာ ပေးတာ မလုပ်ပါနဲ့။',
  },
  'winget-timeout': {
    q: 'WinGet scan က timeout ဖြစ်တယ် ဒါမှမဟုတ် ဘာမှ မတွေ့ဘူး။',
    a: 'App Installer နဲ့ WinGet ရှိပြီး အသစ်ဆုံးဖြစ်ကြောင်း စစ်ပြီး ပြန်ကြိုးစားပါ။ အော့ဖ်လိုင်းစက်က install လုပ်လို့ရတဲ့ ID မပါဘဲ display name တွေပဲ ပြန်ပေးပါတယ်။ အတိအကျ ပြန်လုပ်နည်းကို troubleshooting လမ်းညွှန်မှာ ကြည့်ပါ။',
  },
  'offline-inventory': {
    q: 'Windows backup မှာ app နာမည်တွေပဲ ပါပြီး install လုပ်လို့ရတာ မပါဘူး။',
    a: 'ဒါက အော့ဖ်လိုင်း inventory ရဲ့ ပုံစံပါ။ display name တွေ ပါပေမယ့် manager scan မရှိလို့ အတည်ပြုထားတဲ့ package ID မရှိပါဘူး။ ဒါကြောင့် install plan မှာ မထည့်နိုင်ပါဘူး။',
  },
  'import-rejected': {
    q: 'backup ကို ပြင်ပြီးနောက် app က လက်မခံဘူး။',
    a: 'marker ဒါမှမဟုတ် JSON block တစ်ခု ပြောင်းသွားနိုင်ပါတယ်။ မူရင်းဖိုင်ကို ပြန်ယူ၊ ဒါမှမဟုတ် marker comment နဲ့ JSON ကို ပြုပြင်ပါ။ လူဖတ်တဲ့ ခေါင်းစဉ်တွေပဲ မှန်နေရင် import အတွက် မလုံလောက်ပါဘူး။',
  },
  'missing-uninstall': {
    q: 'Windows မှာ DistroMigrator uninstall entry မရှိဘူး။',
    a: 'အရင်နေရာမှာပဲ ပြန် install လုပ်ပြီး Settings → Uninstall DistroMigrator ကို ပြန်ကြိုးစားပါ။ အဲဒါက uninstaller လိုအပ်တဲ့ registration နဲ့ ဖိုင်တွေကို ပြန်ဖြည့်ပေးပါတယ်။',
  },
}
