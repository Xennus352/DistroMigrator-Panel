export type LegalSection = { id: string; title: string; body: string[]; bullets?: string[] }
export type LegalDoc = { title: string; intro: string; updated: string; summary: string; sections: LegalSection[] }

export const legalCopy: Record<'en' | 'my', { terms: LegalDoc; privacy: LegalDoc }> = {
  en: {
    terms: {
      title: 'Terms of use',
      intro:
        'These terms cover this website and the documentation on it. The DistroMigrator desktop application is a separate program under the MIT licence in its repository.',
      updated: 'Last updated 27 December 2026',
      summary: 'This site provides guides and verified download links. You choose and run every installer yourself.',
      sections: [
        {
          id: 'acceptance',
          title: '1. Using the site means accepting these terms',
          body: [
            'By browsing this site or following its guides you agree to these terms and to the privacy policy. If you do not agree, do not use the site. These terms are not legal advice, and they do not replace the licence text that ships with the application.',
          ],
        },
        {
          id: 'licence',
          title: '2. Licence and source',
          body: [
            'The desktop application is distributed under the MIT licence configured in its repository. The website content is provided for documentation. Package names, operating-system names and manager names belong to their respective owners and are used only to describe compatibility.',
          ],
        },
        {
          id: 'builds',
          title: '3. Builds are unsigned and may be unpublished',
          body: [
            'The 0.1.0 Linux DEB and RPM files are downloadable development builds with SHA-256 checksums. They are not code-signed or guaranteed to run on every distribution. Windows and AppImage files remain unavailable.',
          ],
          bullets: [
            'Do not disable SmartScreen, antivirus or operating-system protections to install a build.',
            'Only install a file whose source and SHA-256 checksum you can verify.',
            'Only files with an active Download button and checksum on the Downloads page are available.',
          ],
        },
        {
          id: 'responsibility',
          title: '4. You review and run installs yourself',
          body: [
            'DistroMigrator proposes package mappings and an install plan. It does not install anything silently, and this website cannot install anything at all. You are responsible for reading the plan, checking the target package manager, and deciding whether an installation is appropriate.',
            'Backups can contain configuration files with tokens, keys, personal paths and other secrets. Keep them private. Do not upload a real backup to an issue, chat or public repository.',
          ],
        },
        {
          id: 'warranty',
          title: '5. No warranty',
          body: [
            'The site and the application are provided “as is”, without warranty of any kind, express or implied, including fitness for a particular purpose. To the maximum extent permitted by law, the maintainers are not liable for data loss, failed installations, broken systems or other damages arising from use of the application or these guides.',
          ],
        },
        {
          id: 'acceptable-use',
          title: '6. Acceptable use',
          body: ['You agree not to use this site or its guides to:'],
          bullets: [
            'Install software in violation of its licence or an organisation’s policy.',
            'Bypass security controls, signing requirements or administrator approval.',
            'Misrepresent an unsigned or local build as an official signed release.',
            'Distribute malware or use the documentation to harm a system or network.',
          ],
        },
        {
          id: 'changes',
          title: '7. Changes and contact',
          body: [
            'These terms may change as the project develops; the date above is the current version. Material changes will be reflected on this page. Questions can be raised through the repository at github.com/Xennus352/DistroMigrator.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Privacy policy',
      intro:
        'This site offers documentation and a public community. It has no accounts or analytics. Your software inventory and backups stay on your own machine.',
      updated: 'Last updated 27 December 2026',
      summary: 'Your software inventory is not sent to this site. Community posts, replies and reports are stored on the server; display preferences stay in your browser.',
      sections: [
        {
          id: 'no-account',
          title: '1. No account, no inventory upload',
          body: [
            'You do not create an account to read these guides. The website cannot read your installed packages, your backup file or your configuration files. Scanning, exporting and importing happen in the desktop application on your own machine, and you move the Markdown file yourself.',
          ],
        },
        {
          id: 'community',
          title: '2. Community posts and reports',
          body: [
            'If you post or reply, your chosen name and text are stored in Appwrite and shown publicly. Reports and the reporter name are stored for moderation. New posts and reports are sent to the manager through Telegram. The bot stores messages submitted through its community commands in the same database. Do not include backup files, passwords, tokens or other private information.',
            'To limit spam, the server stores a one-way hash derived from your IP address, action and time window. The hosting provider and Appwrite may process technical request data. Contact the project maintainer to request removal of a post or report.',
          ],
        },
        {
          id: 'local-storage',
          title: '3. What your browser stores',
          body: ['The site stores a few preferences in localStorage on this device. They never leave your browser:'],
          bullets: [
            'distromigrator:theme — light or dark appearance.',
            'distromigrator:language — English or Burmese copy.',
            'distromigrator:walkthrough:v1 — which walkthrough steps you checked.',
            'distromigrator:legal:v1 — that you dismissed the terms notice.',
          ],
        },
        {
          id: 'analytics',
          title: '4. Downloads and analytics',
          body: [
            'The website does not collect download analytics or use advertising trackers. The file host may process standard request logs to deliver a package.',
          ],
        },
        {
          id: 'hosting',
          title: '5. Hosting and technical logs',
          body: [
            'Like any website, the hosting provider may process standard request data such as IP address, user agent, requested URL and timestamps to serve pages, prevent abuse and keep the service running. This site does not use those logs to build profiles of visitors.',
          ],
        },
        {
          id: 'external',
          title: '6. External services and links',
          body: [
            'Fonts are requested from Google Fonts, which receives standard request data such as your IP address and browser. Community data is stored with Appwrite, manager notifications use Telegram, and release downloads can open GitHub. Each service has its own privacy policy.',
          ],
        },
        {
          id: 'choices',
          title: '7. Your choices',
          body: [
            'You can clear the localStorage keys above through your browser settings at any time. Clearing them resets the theme, language, walkthrough progress and the terms notice. Contact the maintainer to request removal of community content.',
          ],
        },
        {
          id: 'contact',
          title: '8. Changes and contact',
          body: [
            'If this policy changes, the date above will change too. Privacy questions can be raised through the repository at github.com/Xennus352/DistroMigrator.',
          ],
        },
      ],
    },
  },
  my: {
    terms: {
      title: 'အသုံးပြုမှု သတ်မှတ်ချက်များ',
      intro:
        'ဒီသတ်မှတ်ချက်တွေက ဒီဝဘ်ဆိုက်နဲ့ ဒီမှာပါတဲ့ လမ်းညွှန်တွေအတွက်ပါ။ DistroMigrator desktop app က repository ထဲက MIT လိုင်စင်အောက်မှာ ရှိတဲ့ သီးခြား program တစ်ခုပါ။',
      updated: 'နောက်ဆုံး ပြင်ဆင်ချိန် — ၂၇ ဒီဇင်ဘာ ၂၀၂၆',
      summary: 'ဒီဆိုက်တွင် လမ်းညွှန်နှင့် စစ်ဆေးထားသော download link များ ပါဝင်သည်။ installer တိုင်းကို သင်ကိုယ်တိုင် ရွေးပြီး run ပါ။',
      sections: [
        {
          id: 'acceptance',
          title: '၁။ ဆိုက်ကို သုံးတာနဲ့ ဒီသတ်မှတ်ချက်တွေကို လက်ခံတာပါ',
          body: [
            'ဒီဆိုက်ကို ကြည့်တာ ဒါမှမဟုတ် လမ်းညွှန်တွေ လိုက်လုပ်တာနဲ့ ဒီသတ်မှတ်ချက်တွေနဲ့ ကိုယ်ရေးမူဝါဒကို လက်ခံတာပါ။ သဘောမတူရင် ဆိုက်ကို မသုံးပါနဲ့။ ဒါက ဥပဒေအကြံဉာဏ် မဟုတ်သလို app နဲ့အတူ ပါလာတဲ့ လိုင်စင်စာသားကို အစားထိုးတာလည်း မဟုတ်ပါဘူး။',
          ],
        },
        {
          id: 'licence',
          title: '၂။ လိုင်စင်နဲ့ source',
          body: [
            'Desktop app ကို repository မှာ သတ်မှတ်ထားတဲ့ MIT လိုင်စင်အောက်မှာ ဖြန့်ဝေထားပါတယ်။ ဝဘ်ဆိုက် အကြောင်းအရာတွေက လမ်းညွှန်အတွက်ပါ။ package နာမည်၊ OS နာမည်နဲ့ manager နာမည်တွေက သက်ဆိုင်ရာ ပိုင်ရှင်တွေရဲ့ပါ၊ ကိုက်ညီမှုကို ဖော်ပြဖို့ပဲ သုံးထားပါတယ်။',
          ],
        },
        {
          id: 'builds',
          title: '၃။ Development build များ',
          body: [
            'Linux x64 DEB နဲ့ RPM 0.1.0 development build များကို SHA-256 checksum နှင့်အတူ ဒေါင်းလုဒ်လုပ်နိုင်ပါသည်။ Code-sign မလုပ်ရသေးပါ။ Windows နဲ့ AppImage download များကို စောင့်ဆိုင်းနေဆဲ ဖြစ်ပါသည်။',
          ],
          bullets: [
            'Build တစ်ခု ထည့်ဖို့ SmartScreen၊ antivirus ဒါမှမဟုတ် OS လုံခြုံရေးကို ပိတ်မထားပါနဲ့။',
            'source နဲ့ SHA-256 checksum ကို ကိုယ်တိုင် စစ်လို့ရတဲ့ ဖိုင်ကိုပဲ ထည့်ပါ။',
            'Downloads စာမျက်နှာတွင် Download ခလုတ်နှင့် checksum ပါသော ဖိုင်ကိုသာ ရယူနိုင်ပါသည်။',
          ],
        },
        {
          id: 'responsibility',
          title: '၄။ Install တွေကို သင်ကိုယ်တိုင် စစ်ပြီး run ရပါမယ်',
          body: [
            'DistroMigrator က package mapping နဲ့ install plan ကို အဆိုပြုပါတယ်။ တိတ်တဆိတ် ဘာမှ install မလုပ်ပါဘူး၊ ဒီဝဘ်ဆိုက်ကလည်း ဘာမှ install လုပ်လို့ မရပါဘူး။ plan ကို ဖတ်၊ ပစ်မှတ် package manager ကို စစ်၊ install လုပ်သင့် မသင့် ဆုံးဖြတ်တာက သင့်တာဝန်ပါ။',
            'Backup တွေထဲမှာ token၊ key၊ ကိုယ်ရေးကိုယ်တာ path နဲ့ တခြား လျှို့ဝှက်ချက်တွေ ပါနိုင်ပါတယ်။ ကိုယ်ပိုင်အဖြစ်ပဲ ထားပါ။ တကယ့် backup ကို issue၊ chat ဒါမှမဟုတ် public repository မှာ မတင်ပါနဲ့။',
          ],
        },
        {
          id: 'warranty',
          title: '၅။ အာမခံ မရှိပါ',
          body: [
            'ဆိုက်နဲ့ app ကို “ရှိသည့်အတိုင်း” ပေးထားပါတယ်။ သီးခြားရည်ရွယ်ချက်အတွက် သင့်တော်မှု အပါအဝင် အာမခံ တစ်မျိုးမျိုး မပေးပါဘူး။ ဥပဒေက ခွင့်ပြုသလောက်၊ data ဆုံးရှုံးမှု၊ install မအောင်မြင်မှု၊ စက် ပျက်မှု ဒါမှမဟုတ် app နဲ့ ဒီလမ်းညွှန်တွေ သုံးလို့ ဖြစ်လာတဲ့ တခြား ထိခိုက်မှုတွေအတွက် maintainer တွေ တာဝန်မယူပါဘူး။',
          ],
        },
        {
          id: 'acceptable-use',
          title: '၆။ သင့်တင့်တဲ့ အသုံးပြုမှု',
          body: ['ဒီဆိုက်နဲ့ လမ်းညွှန်တွေကို အောက်ပါအတွက် မသုံးဖို့ သဘောတူပါတယ် —'],
          bullets: [
            'လိုင်စင် ဒါမှမဟုတ် အဖွဲ့အစည်းရဲ့ မူဝါဒကို ချိုးဖောက်ပြီး software ထည့်ခြင်း။',
            'လုံခြုံရေး ထိန်းချုပ်မှု၊ လက်မှတ် လိုအပ်ချက် ဒါမှမဟုတ် admin ခွင့်ပြုချက်ကို ကျော်ခြင်း။',
            'unsigned ဒါမှမဟုတ် ကိုယ့်စက်ထဲက build ကို တရားဝင် signed release လို့ ပြောခြင်း။',
            'Malware ဖြန့်ခြင်း ဒါမှမဟုတ် စက်/ကွန်ရက်ကို ထိခိုက်ဖို့ ဒီစာတမ်းကို သုံးခြင်း။',
          ],
        },
        {
          id: 'changes',
          title: '၇။ ပြောင်းလဲမှုနဲ့ ဆက်သွယ်ရန်',
          body: [
            'Project ဖွံ့ဖြိုးလာတာနဲ့ ဒီသတ်မှတ်ချက်တွေ ပြောင်းနိုင်ပါတယ်။ အပေါ်က ရက်စွဲက လက်ရှိ version ပါ။ အရေးကြီးတဲ့ ပြောင်းလဲမှုတွေကို ဒီစာမျက်နှာမှာ ပြပါမယ်။ မေးခွန်းတွေကို github.com/Xennus352/DistroMigrator မှာ မေးနိုင်ပါတယ်။',
          ],
        },
      ],
    },
    privacy: {
      title: 'ကိုယ်ရေးအချက်အလက် မူဝါဒ',
      intro:
        'ဒီဆိုက်မှာ လမ်းညွှန်နဲ့ အများမြင် အသိုင်းအဝိုင်း ပါဝင်ပါတယ်။ အကောင့်နဲ့ analytics မရှိပါ။ သင့် software စာရင်းနဲ့ backup တွေ သင့်စက်ပေါ်မှာပဲ ရှိပါတယ်။',
      updated: 'နောက်ဆုံး ပြင်ဆင်ချိန် — ၂၇ ဒီဇင်ဘာ ၂၀၂၆',
      summary: 'သင့် software စာရင်းကို ဒီဆိုက်ဆီ မပို့ပါ။ အသိုင်းအဝိုင်း post၊ reply နဲ့ report တွေကို server မှာ သိမ်းပြီး preference တွေကို browser မှာ သိမ်းပါတယ်။',
      sections: [
        {
          id: 'no-account',
          title: '၁။ အကောင့် မလို၊ စာရင်း upload မလို',
          body: [
            'လမ်းညွှန်တွေ ဖတ်ဖို့ အကောင့် ဖွင့်ရန် မလိုပါဘူး။ ဝဘ်ဆိုက်က သင့်စက်ထဲက package၊ backup ဖိုင် ဒါမှမဟုတ် config ဖိုင်တွေကို ဖတ်လို့ မရပါဘူး။ Scan၊ export နဲ့ import က သင့်စက်ပေါ်က desktop app မှာပဲ လုပ်ပြီး Markdown ဖိုင်ကို သင်ကိုယ်တိုင် ရွှေ့ပါတယ်။',
          ],
        },
        {
          id: 'community',
          title: '၂။ အသိုင်းအဝိုင်း post နှင့် report',
          body: [
            'Post သို့မဟုတ် reply တင်လျှင် သင်ရွေးထားသော အမည်နှင့် စာသားကို Appwrite တွင် သိမ်းပြီး အများမြင်ရပါမည်။ Report နှင့် report တင်သူအမည်ကို စိစစ်ရန် သိမ်းပါသည်။ Post အသစ်နှင့် report များကို Telegram မှတစ်ဆင့် manager ထံ အသိပေးပါသည်။ Bot မှ တင်သော community စာများကိုလည်း တူညီသော database တွင် သိမ်းပါသည်။ Backup၊ စကားဝှက်၊ token နှင့် ကိုယ်ရေးအချက်အလက် မထည့်ပါနှင့်။',
            'Spam ကန့်သတ်ရန် IP address၊ လုပ်ဆောင်ချက်နှင့် အချိန်ကာလမှ တွက်ထားသော one-way hash ကို server တွင် သိမ်းပါသည်။ Community စာများ ဖယ်ရှားရန် project ထိန်းသိမ်းသူထံ ဆက်သွယ်ပါ။',
          ],
        },
        {
          id: 'local-storage',
          title: '၂။ Browser က ဘာတွေ သိမ်းလဲ',
          body: ['ဒီစက်ပေါ်က localStorage မှာ preference အနည်းငယ်ပဲ သိမ်းပါတယ်။ Browser ထဲကနေ ဘယ်တော့မှ မထွက်ပါဘူး —'],
          bullets: [
            'distromigrator:theme — အလင်း ဒါမှမဟုတ် အမှောင် အသွင်အပြင်။',
            'distromigrator:language — အင်္ဂလိပ် ဒါမှမဟုတ် မြန်မာ။',
            'distromigrator:walkthrough:v1 — သင်စစ်ထားတဲ့ walkthrough အဆင့်တွေ။',
            'distromigrator:legal:v1 — သတ်မှတ်ချက် အသိပေးချက်ကို ပိတ်ထားကြောင်း။',
          ],
        },
        {
          id: 'analytics',
          title: '၃။ ဒေါင်းလုဒ်နှင့် analytics',
          body: [
            'ဤဆိုက်တွင် ဒေါင်းလုဒ် analytics သို့မဟုတ် ကြော်ငြာ tracker မသုံးပါ။ ဖိုင်ပို့ဆောင်ရန် hosting provider က ပုံမှန် request log များကို စီမံနိုင်ပါသည်။',
          ],
        },
        {
          id: 'hosting',
          title: '၄။ Hosting နဲ့ နည်းပညာ log များ',
          body: [
            'ဝဘ်ဆိုက် တိုင်းလိုပဲ hosting provider က စာမျက်နှာ ပို့ဖို့၊ အလွဲသုံးမှု ကာကွယ်ဖို့နဲ့ service လည်ပတ်ဖို့ IP address၊ user agent၊ တောင်းဆိုတဲ့ URL နဲ့ အချိန်တွေလို ပုံမှန် request data တွေကို စီမံနိုင်ပါတယ်။ ဒီဆိုက်က အဲဒီ log တွေကို လူတွေရဲ့ profile ဖန်တီးဖို့ မသုံးပါဘူး။',
          ],
        },
        {
          id: 'external',
          title: '၅။ ပြင်ပ ဝန်ဆောင်မှုနဲ့ link များ',
          body: [
            'Font တွေကို Google Fonts ကနေ တောင်းပါတယ်။ အဲဒီမှာ သင့် IP နဲ့ browser အချက်အလက်လို ပုံမှန် request data တွေ ရပါတယ်။ GitHub ဒါမှမဟုတ် package manager စာတမ်းတွေဆီက link တွေက သီးခြား ကိုယ်ရေးမူဝါဒ ရှိတဲ့ ပြင်ပဆိုက်တွေကို ဖွင့်ပါတယ်။ အဲဒီဝန်ဆောင်မှုတွေကို ဒီဆိုက်က မထိန်းချုပ်ပါဘူး။',
          ],
        },
        {
          id: 'choices',
          title: '၆။ သင့်ရွေးချယ်မှု',
          body: [
            'အပေါ်က localStorage key တွေကို browser setting ကနေ အချိန်မရွေး ရှင်းလို့ရပါတယ်။ ရှင်းလိုက်ရင် theme၊ language၊ walkthrough အခြေအနေနဲ့ သတ်မှတ်ချက် အသိပေးချက် ပြန်စပါမယ်။ Community စာများ ဖယ်ရှားရန် project ထိန်းသိမ်းသူထံ ဆက်သွယ်ပါ။',
          ],
        },
        {
          id: 'contact',
          title: '၇။ ပြောင်းလဲမှုနဲ့ ဆက်သွယ်ရန်',
          body: [
            'ဒီမူဝါဒ ပြောင်းရင် အပေါ်က ရက်စွဲလည်း ပြောင်းပါမယ်။ ကိုယ်ရေးအချက်အလက် မေးခွန်းတွေကို github.com/Xennus352/DistroMigrator မှာ မေးနိုင်ပါတယ်။',
          ],
        },
      ],
    },
  },
}
