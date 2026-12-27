/* Burmese walkthrough copy. Package names and file paths stay as-is. */

export const WALKTHROUGH_MY = {
  title: 'ပထမဆုံး migration ကို တစ်ဆင့်ချင်း',
  intro:
    'ကိုက်ညီမှု စစ်တာကနေ မူရင်းစက်ကို scan လုပ်၊ Markdown backup ကို ယူသွား၊ စက်အသစ်မှာ install plan ကို ပြန်စစ်တာအထိ တစ်လမ်းတည်း။ အဆင့် ဆယ်ဆင့်ကို တစ်ဆင့်ချင်း ဖတ်ပါ။',
  progressLabel: 'အဆင့် ပြီးပါပြီ',
  reset: 'အခြေအနေ ပြန်စရန်',
  stepLabel: (i: number, n: number) => `အဆင့် ${i} / ${n}`,
  doneLabel: 'ဒီအဆင့် ပြီးပါပြီ',
  doneHint: 'အခြေအနေကို ဒီ browser ထဲမှာပဲ သိမ်းထားပါတယ်။',
  expectLabel: 'ဒါကို တွေ့ရပါမယ်',
  whereLabel: 'ဘယ်မှာ',
  finishTitle: 'ဒါက တစ်ခုလုံး လည်ပတ်မှုပါ',
  finishBody:
    'Migration ဆိုတာ စစ်ပြီးသား package စာရင်းပါ၊ clone မဟုတ်ပါဘူး။ စက်အသစ် အလုပ်ဖြစ်တဲ့အထိ backup ကို သိမ်းထားပြီး၊ လျှို့ဝှက်ချက်တွေ ပါရင် ပြီးမှ ဖျက်ပါ။',
  finishCta: 'လမ်းညွှန်တွေ ဖတ်ရန်',
  nextStep: 'နောက်အဆင့်',
  prevStep: 'အရင်အဆင့်',
  where: {
    'Source machine': 'မူရင်းစက်',
    'Target machine': 'ပစ်မှတ်စက်',
    'Both machines': 'စက်နှစ်လုံးလုံး',
    'This browser': 'ဒီ browser',
  } as Record<string, string>,
  steps: {
    'check-compatibility': {
      title: 'အရင်ဆုံး ကိုက်ညီမှု စစ်ပါ',
      goal: 'မူရင်းနဲ့ ပစ်မှတ် system၊ package manager တွေ ပံ့ပိုးထားလား အရင်သိပါ။',
      body: 'ဘာမှ မထည့်ခင် compatibility စာမျက်နှာကို ဖတ်ပါ။ scanner ပံ့ပိုးမှု၊ package ပုံစံနဲ့ တကယ် run စမ်းထားမှုက မတူညီတဲ့ အချက်သုံးချက်ပါ။',
      bullets: [
        'OS နှစ်ခုလုံးမှာ ပံ့ပိုးထားတဲ့ package manager ရှိကြောင်း စစ်ပါ။',
        'သင်လိုတဲ့ app က ပစ်မှတ်မှာ တကယ်ရှိလား ကြည့်ပါ။',
        'ကန့်သတ်ချက်တွေ မှတ်ထားပါ — NixOS၊ Gentoo၊ Void နဲ့ Slackware မှာ native scanner မရှိပါဘူး။',
      ],
      expect: 'ဘယ် manager တွေ scan လုပ်မလဲ၊ ဘယ် package တွေမှာ အစားထိုး မရှိနိုင်လဲ သိပြီးဖြစ်ပါမယ်။',
    },
    'install-source': {
      title: 'မူရင်းစက်မှာ DistroMigrator ထည့်ပါ',
      goal: 'သင်ထွက်ခွာမယ့် စက်မှာ OS နဲ့ ကိုက်တဲ့ package ကို သုံးပြီး app ကို ထည့်ပါ။',
      body: 'လက်ရှိမှာ Linux x64 DEB နဲ့ RPM development build များကို ရယူနိုင်ပါတယ်။ Debian/Ubuntu အတွက် DEB၊ Fedora/openSUSE အတွက် RPM ကို ရွေးပါ။ Windows နဲ့ AppImage download များကို စောင့်ဆိုင်းနေဆဲ ဖြစ်ပါတယ်။',
      bullets: [
        'Windows: setup EXE ကို double-click လုပ်ပြီး ခွင့်ပြုချက် ပေးကာ Next နဲ့ Finish အထိ ဆက်ပါ။',
        'Debian / Ubuntu: DEB ကို double-click လုပ်ပြီး Software Center ထဲမှာ Install ရွေးပါ ဒါမှမဟုတ် GDebi သုံးပါ။',
        'Fedora / openSUSE: RPM ကို Software Installer နဲ့ ဖွင့်ပြီး Install ရွေးပါ။',
        '0.1.0 build တွေက unsigned ဖြစ်လို့ Windows SmartScreen က publisher အတည်ပြုခိုင်းနိုင်ပါတယ်။',
      ],
      expect: 'app ပွင့်လာပြီး Settings ထဲက လိုအပ်ချက် စစ်ဆေးမှုတွေ dependency မရှိလို့ error မတက်ဘဲ ပြီးပါမယ်။',
      note: {
        title: 'ရနိုင်သော package ကို ရွေးပါ',
        text: 'Linux DEB နဲ့ RPM အတွက် download link နဲ့ SHA-256 checksum ကို downloads စာမျက်နှာမှာ ကြည့်နိုင်ပါတယ်။ Windows နဲ့ AppImage package များကို စောင့်ဆိုင်းနေဆဲ ဖြစ်ပါတယ်။',
      },
    },
    scan: {
      title: 'မူရင်းစက်ကို scan လုပ်ပါ',
      goal: 'ထည့်ထားတဲ့ package စာရင်းကို ဖတ်ပြီး tool တွေကို ရှာပါ။',
      body: 'scan စာမျက်နှာ ဖွင့်ပြီး scan လုပ်ပါ။ manager တစ်ခုချင်း သီးခြား ပြန်ပေးတာမို့ WinGet နှေးနေလည်း Scoop ဒါမှမဟုတ် Chocolatey ရလဒ် မရပ်ပါဘူး။ သတိပေးချက်တွေကို မဖျောက်ဘဲ ဖတ်ပါ။',
      bullets: [
        'မျှော်လင့်ထားတဲ့ manager တိုင်း ရှာတွေ့ကြောင်း စစ်ပါ။',
        'manager တိုင်း အပြီးသတ်အောင် စောင့်ပါ။ timeout ဆိုရင် စာရင်း မပြည့်စုံပါဘူး။',
        'Windows မှာ အော့ဖ်လိုင်းစက်က install ID မပါဘဲ display name တွေပဲ ပြန်ပေးနိုင်ပါတယ်။',
      ],
      expect: 'Package တွေ၊ ရှာတွေ့တဲ့ toolchain တွေနဲ့ ကျော်သွားတဲ့ manager အတွက် သတိပေးချက်တွေ စာရင်းမှာ ပါပါမယ်။',
      note: {
        title: 'ရှာတွေ့တာက ecosystem တစ်ခုလုံး မဟုတ်ပါဘူး',
        text: 'ရှာတွေ့တဲ့ toolchain ကို tool အနေနဲ့ မှတ်ထားပါတယ်။ language runtime ထဲမှာ ထည့်ထားတဲ့ package တွေကို အလိုအလျောက် စာရင်းမပြုပါဘူး။',
      },
    },
    'choose-files': {
      title: 'Config ဖိုင်တွေ ရွေးပါ',
      goal: 'လျှို့ဝှက်ချက်နဲ့ cache တွေ မပါဘဲ ယူသွားချင်တဲ့ config ကိုပဲ ရွေးပါ။',
      body: 'သိထားတဲ့ config ဖိုင်တွေက allowlist ကနေ လာပါတယ်။ allowlist မမိထားတဲ့ ဖိုင် ဒါမှမဟုတ် folder ကို တစ်ခုချင်း ထပ်ထည့်နိုင်ပါတယ်။ source symlink နဲ့ ပုံမှန် generated folder တွေ backup ထဲ မပါပါဘူး။',
      bullets: [
        '2 MiB ကျော်တဲ့ ဖိုင်တစ်ခုချင်းကို ကျော်နိုင်ပါတယ်။',
        'Backup က ကိုယ်ပိုင်ပါ — token၊ key နဲ့ ကိုယ်ရေးကိုယ်တာ path တွေ ပါနိုင်ပါတယ်။',
        'Browser profile နဲ့ စာဖိုင်ထဲ ကူးထည့်လို့ မရတဲ့အရာတွေကို မရွေးပါနဲ့။',
      ],
      expect: 'ရွေးထားတဲ့ ဖိုင်စာရင်းမှာ ရွှေ့ချင်တဲ့ config တွေပဲ ပါပြီး မမျှော်လင့်တဲ့ အရာ မပါပါဘူး။',
    },
    export: {
      title: 'Markdown backup ကို ထုတ်ပါ',
      goal: 'စာရင်းနဲ့ import data ကို သယ်တဲ့ ဖတ်ရလွယ်တဲ့ `.md` ဖိုင်တစ်ခု ရေးပါ။',
      body: 'Export ရွေးပြီး ဖိုင်ကို သိမ်းပါ။ လူဖတ်တဲ့ ခေါင်းစဉ်တွေက သင်အတွက်ပါ၊ ပစ်မှတ်က import လုပ်တာက `distro-migrator:*` JSON block လေးခုပါ။ နှစ်မျိုးလုံး ပါကြောင်း ဖိုင်ကို တစ်ခါ ဖွင့်ကြည့်ပါ။',
      expect: 'ဖတ်ရလွယ်တဲ့ အပိုင်းတွေနဲ့ JSON marker block လေးခု ပါတဲ့ `.md` ဖိုင် ရှိပါမယ်။',
      note: {
        title: 'ဝဘ်ဆိုက်က ဖိုင်ကို ဘယ်တော့မှ မရပါဘူး',
        text: 'upload အဆင့် မရှိပါဘူး။ နောက်အဆင့်မှာ backup ကို သင်ကိုယ်တိုင် ရွှေ့ပါ။',
      },
    },
    transfer: {
      title: 'ဖိုင်ကို ပစ်မှတ်စက်ဆီ ရွှေ့ပါ',
      goal: 'USB drive၊ shared folder ဒါမှမဟုတ် သင့် file manager နဲ့ backup ကို စက်အသစ်ဆီ ပို့ပါ။',
      body: 'USB drive ထိုးပြီး `.md` ဖိုင်ကို ကူးယူကာ စက်အသစ်မှာ ဖွင့်ပါ။ ကွန်ရက် shared folder လည်း ရပါတယ်။ ဒီဖိုင်က သာမန် စာရွက်စာတမ်းတစ်ခုပါ၊ terminal မလိုပါဘူး။',
      expect: 'ပစ်မှတ်စက်မှာ ဖိုင်တူတူ ပွင့်ပြီး marker လေးခု ရှိနေပါသေးတယ်။',
    },
    import: {
      title: 'ပစ်မှတ်စက်မှာ backup ကို import လုပ်ပါ',
      goal: 'Backup ကို ဖတ်ပြီး ဒီစက်အတွက် ဘာတွေ mapping လုပ်နိုင်လဲ ကြည့်ပါ။',
      body: 'ပစ်မှတ်စက်မှာ DistroMigrator ထည့်၊ Import ဖွင့်ပြီး ဖိုင်ကို ရွေးပါ။ app က ပစ်မှတ်ရဲ့ manager တွေကို ရှာပြီး plan တစ်ခု တည်ဆောက်ပါတယ်။ ဒီအဆင့်မှာ ဘာမှ install မလုပ်ရသေးပါဘူး။',
      expect: 'Mapping ရတဲ့ package၊ မရွေးထားတဲ့ မသိ package နဲ့ parse သတိပေးချက်တွေ ပါတဲ့ review screen ပေါ်လာပါမယ်။',
      note: {
        title: 'ဖိုင် ပယ်ခံရတာ များသောအားဖြင့် JSON ပြင်ထားလို့ပါ',
        text: 'Import မရရင် တခြားဘာမှ မပြင်ခင် မူရင်း backup ကို ပြန်ယူပါ။',
      },
    },
    review: {
      title: 'Mapping၊ သတိပေးချက်နဲ့ install plan ကို စစ်ပါ',
      goal: 'တစ်ခုမှ မ install ခင် ဒီစက်မှာ ဘာတွေ ပါမလဲ ဆုံးဖြတ်ပါ။',
      body: 'သိတဲ့ mapping တွေကို ကြိုရွေးထားပါတယ်။ မသိတဲ့ cross-OS နာမည်တွေ ရွေးမထားပါဘူး။ Linux ကနေ Windows ကို mapping က WinGet ပဲ ပစ်မှတ်ထားတာမို့ WinGet ID ကို Scoop ဒါမှမဟုတ် Chocolatey ဆီ မပို့ပါဘူး။ Plan ကို လိုင်းလိုက် ဖတ်ပါ။',
      bullets: [
        'အသုံးမလုပ်တော့တဲ့ အရာတွေကို ရွေးဖြုတ်ပါ။',
        'Plan တစ်ခုချင်းစီမှာ ပါတဲ့ manager ကို စစ်ပါ။',
        'မသိတဲ့ mapping ကို error မဟုတ်ဘဲ သင်ဆုံးဖြတ်ရမယ့် အချက်အဖြစ် ကြည့်ပါ။',
      ],
      expect: 'ရွေးထားတဲ့ စာရင်းက သင်တကယ် ထည့်ချင်တဲ့အရာနဲ့ ကိုက်ပါမယ်။',
    },
    install: {
      title: 'ရွေးထားတဲ့ package တွေ install လုပ်ပါ',
      goal: 'စစ်ပြီးသား plan ကိုပဲ run ပြီး install တစ်ခုချင်းကို ကြည့်ပါ။',
      body: 'app ထဲကနေ installation စပါ။ progress စာရင်း စီးလာပါမယ်။ OS က ခွင့်ပြုချက် တောင်းရင် အဲဒီ prompt ကိုပဲ အတည်ပြုပါ။ မတောင်းအောင် app တစ်ခုလုံးကို administrator အနေနဲ့ မ run ပါနဲ့။ မအောင်မြင်တဲ့ package ကို အသေးစိတ်နဲ့ ပြပါတယ်။',
      expect: 'ရွေးထားတဲ့ package တစ်ခုချင်းရဲ့ ရလဒ်ကို app က ပြပြီး မအောင်မြင်မှုတွေကို တိတ်တဆိတ် မထားဘဲ ဖတ်လို့ရပါမယ်။',
    },
    after: {
      title: 'အလိုအလျောက် မဖြစ်တာတွေ ပြီးအောင်လုပ်ပါ',
      goal: 'Config ဖိုင်တွေကို ကိုယ်တိုင် ပြင်ပြီး စက်အသစ် တကယ် အသုံးဝင်ကြောင်း အတည်ပြုပါ။',
      body: 'Config အကြောင်းအရာကို backup ထဲ သိမ်းထားပေမယ့် အခုအချိန်မှာ ကိုယ်တိုင် ပြန်ထည့်ရပါတယ်။ ရှိပြီးသား installation တွေကို မဖြုတ်ပါဘူး။ Runtime version တွေ အတိအကျ ပြန်မဖြစ်လာတာမို့ project တစ်ခုချင်းရဲ့ လိုအပ်ချက်ကို စစ်ပါ။',
      bullets: [
        'dotfiles အပိုင်းကို ဖွင့်ပြီး ဖိုင်တစ်ခုချင်းကို ကိုယ်တိုင် ထည့် ဒါမှမဟုတ် ပေါင်းပါ။',
        'ရှိပြီးသား ပစ်မှတ်ဖိုင်ကို မဖျက်ခင် backup ယူပါ။',
        'Project တွေ လိုအပ်တဲ့ runtime version ကို install လုပ်ပြီး pin လုပ်ပါ။',
        'စက် အလုပ်ဖြစ်တဲ့အထိ backup ကို သိမ်းထားပြီး၊ လျှို့ဝှက်ချက်တွေ ပါရင် ပြီးမှ ဖျက်ပါ။',
      ],
      expect: 'သင်ဂရုစိုက်တဲ့ project တစ်ခုက သင်ရွေးထားတဲ့ package နဲ့ config နဲ့အတူ စက်အသစ်မှာ build ဒါမှမဟုတ် run နိုင်ပါမယ်။',
    },
  } as Record<string, { title: string; goal: string; body: string; bullets?: string[]; expect?: string; note?: { title: string; text: string } }>,
}
