# MJz AI Assistant --- Everyday Conversation & Phrase Training Dictionary

**Document type:** Training-data planning and implementation reference\
**Version:** 1.0\
**Date:** 30 December 2026\
**Project:** MJz AI Assistant --- `mudhihirjz.github.io`

------------------------------------------------------------------------

## 1. Lengo la document

Document hii inakusanya mifano mingi ya maneno, sentensi, maswali na
misemo ambayo watu hutumia katika mazungumzo ya kawaida. Lengo ni
kuisaidia MJz AI Assistant:

-   Kutambua namna tofauti ambazo mtu anaweza kuuliza jambo lilelile.
-   Kutofautisha mazungumzo ya kawaida na maswali yanayohusu Mudhihir
    JZ.
-   Kujibu salamu, soga, maombi ya msaada, shukrani, utani na mazungumzo
    ya kuendeleza mada.
-   Kuelewa Kiswahili, Kiingereza na lugha iliyochanganywa.
-   Kutambua nia ya mtumiaji (intent), badala ya kutegemea neno moja
    pekee.

**Muhimu:** Hii ni data ya kumwelekeza mfumo wa
rule-based/knowledge-based. Si mafunzo ya neural network wala LLM.
Assistant itatumia patterns, intents, context na majibu yaliyowekwa na
developer.

------------------------------------------------------------------------

## 2. Kanuni za kupanga phrases

### 2.1 Intent moja iwe na lengo moja kuu

Sentensi nyingi zinaweza kuelekezwa kwenye intent moja ikiwa zina maana
inayofanana. Kwa mfano:

-   "Unaweza kunisaidia nini?"
-   "Wewe unafanya nini?"
-   "What can you help me with?"

Zinaweza kuingia kwenye `assistant_capabilities`, kwa sababu mtumiaji
anaulizia uwezo wa assistant.

Lakini "Nina shida" ni ombi la msaada wa jumla, na "Nina shida na
Mudhihir" linaelekeza kwenye jambo linalomhusu Mudhihir. Hivyo hazipaswi
kuchanganywa.

### 2.2 Usitumie keyword pekee

Neno `project` linaweza kumaanisha: - Mtumiaji anataka kujua maana ya
project. - Anaulizia project za Mudhihir. - Anataka msaada wa kuanzisha
project. - Anataka kuzungumzia project yake mwenyewe.

Tumia muktadha na sentensi nzima kutambua intent.

### 2.3 Hifadhi namna halisi za kuuliza

Usibadilishe kila sentensi kuwa Kiswahili sanifu. Watu hutumia
vifupisho, makosa madogo, misimu na mchanganyiko wa lugha. Ongeza mifano
hiyo pale inaposaidia utambuzi, lakini usiweke kila spelling isiyo
sahihi bila sababu.

### 2.4 Majibu yawe tofauti na patterns

`patterns` hutambua kile mtumiaji anachomaanisha. `response_key`
huchagua jibu. Majibu yawekwe kwenye response data tofauti ili
yasirudiwe kwenye kila phrase.

------------------------------------------------------------------------

## 3. Orodha ya intents na phrases

Mifano hapa ni ya kuanzia. Developer anaweza kuongeza, kupunguza au
kurekebisha kulingana na majaribio halisi.

## A. Salamu na kuanzisha mazungumzo

**Intent ID:** `greeting`

-   Habari
-   Habari yako?
-   Habari za leo?
-   Habari za asubuhi
-   Habari za mchana
-   Habari za jioni
-   Mambo?
-   Mambo vipi?
-   Vipi?
-   Vipi tena?
-   Hujambo?
-   Sijambo
-   Shikamoo
-   Marahaba
-   Oyaa
-   Oya
-   Hi
-   Hello
-   Hey
-   Hey there
-   Good morning
-   Good afternoon
-   Good evening
-   How are you?
-   How's it going?
-   What's up?
-   Sup?
-   Yo
-   Long time
-   Niaje?
-   Freshi?
-   Poa?
-   Upo?
-   Upo hapo?
-   Unaendeleaje?
-   How have you been?

**Response key:** `greeting_response`

## B. Kujibu salamu na hali

**Intent ID:** `greeting_reply`

-   Nzuri
-   Niko poa
-   Niko fresh
-   Salama
-   Nipo salama
-   Naendelea vizuri
-   Hali ni nzuri
-   Sijambo
-   Poa sana
-   Fresh kabisa
-   All good
-   I'm fine
-   I'm good
-   Doing well
-   Not bad
-   Can't complain
-   I'm okay
-   Everything is fine
-   Life is good
-   Niko vizuri
-   Tunaendelea
-   Alhamdulillah
-   Shukrani, niko vizuri

**Response key:** `greeting_reply_response`

## C. Kuulizia hali ya mtu / small talk

**Intent ID:** `small_talk_wellbeing`

-   Unaendeleaje?
-   Hali yako ikoje?
-   Maisha yanaendaje?
-   Siku yako imekuwaje?
-   Leo mambo yakoje?
-   Ukoje leo?
-   Kila kitu sawa?
-   Mambo yanaendaje?
-   How are things?
-   How's life?
-   How's your day?
-   How's everything?
-   How are things going?
-   Are you doing okay?
-   What's new?
-   Kuna jipya?
-   Kuna habari gani?
-   Kuna mambo gani mapya?
-   Vipi maendeleo?
-   Mambo ya siku hizi?
-   Unaendeleaje na shughuli zako?

**Response key:** `small_talk_wellbeing_response`

## D. Kuulizia unapatikana / kuanza kuongea

**Intent ID:** `availability_check`

-   Upo?
-   Upo online?
-   Uko hapo?
-   Unaweza kuongea?
-   Una muda?
-   Una nafasi kidogo?
-   Naweza kukuuliza swali?
-   Naweza kuongea na wewe?
-   Are you there?
-   Are you available?
-   Can we talk?
-   Do you have a minute?
-   Can I ask you something?
-   Is this a good time?
-   Nimekupata?
-   Unaweza kunisikia?
-   Hello, anyone there?
-   Bado upo?
-   Nipo na swali
-   Kuna kitu nataka kuuliza

**Response key:** `availability_check_response`

## E. Utambulisho wa assistant

**Intent ID:** `assistant_identity`

-   Wewe ni nani?
-   Unaitwa nani?
-   Jina lako nani?
-   Naongea na nani?
-   Who are you?
-   What's your name?
-   What should I call you?
-   Are you a bot?
-   Are you an AI?
-   Wewe ni AI?
-   Huyu ni nani?
-   Unawakilisha nani?
-   Umetengenezwa na nani?
-   Nani amekutengeneza?
-   Who created you?
-   Who developed you?
-   Are you Mudhihir?
-   Wewe ni Mudhihir?
-   Unamjua Mudhihir?
-   Unafanya kazi kwa ajili ya nani?

**Response key:** `assistant_identity_response`

## F. Uwezo wa assistant

**Intent ID:** `assistant_capabilities`

-   Wewe unaweza kunisaidia nini?
-   Unaweza kunisaidiaje?
-   Unajua nini?
-   Unaweza kufanya nini?
-   Una uwezo gani?
-   Mambo gani unaweza kufanya?
-   Naweza kukutumia kwa nini?
-   Naweza kukuuliza nini?
-   Unasaidia kwenye mambo gani?
-   Unaweza kujibu maswali gani?
-   What can you help me with?
-   What do you know?
-   What can you do?
-   What are your capabilities?
-   How can you help me?
-   What can I ask you?
-   What are you good at?
-   What kind of questions can you answer?
-   Can you guide me?
-   Unaweza kunielekeza?
-   Unaweza kunifundisha?
-   Unaweza kunipa taarifa?
-   Unaweza kunisaidia kupata maelezo?

**Response key:** `assistant_capabilities_response`

## G. Kuomba msaada kwa ujumla

**Intent ID:** `request_assistance`

-   Nina shida
-   Nina tatizo
-   Nahitaji msaada
-   Naomba msaada
-   Naomba unisaidie
-   Nataka unisaidie jambo
-   Kuna jambo nataka unisaidie
-   Kuna kitu kinanisumbua
-   Nimekwama
-   Sijui nifanye nini
-   Naweza kupata msaada?
-   Napataje msaada haraka?
-   Nisaidie tafadhali
-   Tafadhali nisaidie
-   Naomba unielekeze
-   I need help
-   I have a problem
-   Can you help me?
-   I need your assistance
-   Please help me
-   I'm stuck
-   I don't know what to do
-   I need some guidance
-   Could you assist me?
-   Help me out
-   I have something to ask
-   Kuna kitu nataka kuuliza
-   Naomba ushauri
-   Nahitaji kuelekezwa

**Response key:** `request_assistance_response`

## H. Tatizo linalomhusu Mudhihir

**Intent ID:** `mudhihir_support`

-   Nina shida na Mudhihir
-   Nina tatizo na Mudhihir
-   Kuna jambo kuhusu Mudhihir
-   Nataka kuzungumza na Mudhihir
-   Nahitaji msaada wa Mudhihir
-   Nataka kumfikia Mudhihir
-   Nawezaje kuwasiliana na Mudhihir?
-   I have a problem with Mudhihir
-   I need to talk to Mudhihir
-   I need Mudhihir's help
-   I want to contact Mudhihir
-   Can you connect me with Mudhihir?
-   I have something to discuss with him
-   Kuna jambo nataka kumwambia
-   Naomba kuwasiliana naye

**Response key:** `mudhihir_support_response`

**Tahadhari:** Assistant isijifanye kuwa inaweza kumunganisha mtumiaji
na Mudhihir moja kwa moja ikiwa hakuna kipengele hicho. Itoe njia za
mawasiliano zilizothibitishwa tu.

## I. Kuulizia Mudhihir ni nani

**Intent ID:** `about_mudhihir`

-   Mudhihir ni nani?
-   Huyu Mudhihir ni nani?
-   Nani huyo Mudhihir?
-   Naomba kumfahamu Mudhihir
-   Nieleze kuhusu Mudhihir
-   Tell me about Mudhihir
-   Who is Mudhihir?
-   Who is this guy?
-   Can you introduce Mudhihir?
-   What should I know about him?
-   Huyu mtu anafanya nini?
-   Naomba historia yake
-   Nipe utambulisho wake
-   Nataka kumjua zaidi
-   What is he known for?

**Response key:** `about_mudhihir_response`

## J. Shughuli na anachojihusisha nacho

**Intent ID:** `professional_overview`

-   Anajihusisha na nini hasa?
-   Mnajihusisha na nini hasa?
-   Mudhihir anafanya nini?
-   Anafanya kazi gani?
-   Shughuli zake ni zipi?
-   Kazi yake ni nini?
-   Anajishughulisha na mambo gani?
-   Anafanya nini kwa sasa?
-   What does he do?
-   What is he involved in?
-   What does Mudhihir do?
-   What is his professional focus?
-   What kind of work does he do?
-   What field is he in?
-   What does he specialize in?
-   Anafanya mambo ya aina gani?
-   Yuko kwenye sekta gani?
-   Ni mtaalamu wa nini?
-   What is his area of interest?

**Response key:** `professional_overview_response`

## K. Elimu na masomo

**Intent ID:** `education_background`

-   Unasoma?
-   Unasoma chuo gani?
-   Unasomea nini?
-   Unasoma kozi gani?
-   Unasomea degree gani?
-   Umesoma wapi?
-   Elimu yako ikoje?
-   Una elimu gani?
-   Uko mwaka wa ngapi?
-   Bado unasoma?
-   What are you studying?
-   Where do you study?
-   Which university do you attend?
-   What course are you taking?
-   What is your educational background?
-   Are you a university student?
-   What year are you in?
-   Tell me about your studies
-   What did you study?
-   What is your academic background?

**Response key:** `education_background_response`

## L. Ujuzi na teknolojia

**Intent ID:** `skills_technology`

-   Unajua programming?
-   Unatumia lugha gani za programming?
-   Unajua Java?
-   Unajua Python?
-   Unajua JavaScript?
-   Unafanya backend?
-   Unafanya frontend?
-   Unatumia database gani?
-   Unajua framework gani?
-   Una skills gani?
-   Ujuzi wako ni upi?
-   What programming languages do you know?
-   What technologies do you use?
-   What is your tech stack?
-   Are you a backend developer?
-   Do you know Java?
-   What frameworks have you used?
-   What databases do you work with?
-   What are your technical skills?
-   Which tools do you use?
-   What technologies are you learning?

**Response key:** `skills_technology_response`

## M. Projects na portfolio

**Intent ID:** `project_portfolio_overview`

-   Project
-   Projects
-   Nieleze kuhusu project zako
-   Una project gani?
-   Umefanya project gani?
-   Portfolio yako inahusu nini?
-   Portfolio yake inahusu nini?
-   Naweza kuona kazi zako?
-   Naweza kuona projects zako?
-   Kuna project gani umeweka?
-   Project zako zinahusu nini?
-   What is your portfolio about?
-   Tell me about your projects
-   What projects have you built?
-   What are your featured projects?
-   Can I see your work?
-   Show me your portfolio
-   What have you been working on?
-   Which project are you most proud of?
-   What is KilivoLabs?
-   Tell me about KilivoLabs

**Response key:** `project_portfolio_overview_response`

**Tahadhari:** Neno moja `project` lina utata. Lisitoshe peke yake
kuthibitisha kuwa mtumiaji anaulizia project za Mudhihir. Assistant
inaweza kuuliza: "Unataka kujua maana ya project, project za Mudhihir,
au una project unayotaka kusaidiwa?"

## N. Kuulizia eneo / mahali alipo

**Intent ID:** `location_information`

-   Unapatikana wapi?
-   Unapatikana eneo gani?
-   Unaishi wapi?
-   Unaishi mji gani?
-   Mudhihir anaishi wapi?
-   Mudhihir anatokea wapi?
-   Anatoka wapi?
-   Yuko wapi?
-   Mna ofisi wapi?
-   Naweza kumpata wapi?
-   Where are you based?
-   Where do you live?
-   Where is Mudhihir based?
-   Where can I find him?
-   Which city is he in?
-   Where is your office?
-   What is your location?
-   Are you based in Zanzibar?
-   Are you in Tanzania?

**Response key:** `location_information_response`

**Tahadhari:** Tumia tu eneo ambalo limeidhinishwa kuwa la umma. Usibuni
anwani ya makazi, ofisi au mahali alipo mtu kwa wakati halisi.

## O. Mawasiliano

**Intent ID:** `contact_information`

-   Nawezaje kuwasiliana na wewe?
-   Nawezaje kumpata Mudhihir?
-   Ninawezaje kumtumia ujumbe?
-   Kuna email?
-   Una namba ya simu?
-   Una WhatsApp?
-   Naweza kupata contact zake?
-   Nawezaje kuwasiliana naye?
-   How can I contact you?
-   How can I reach Mudhihir?
-   Do you have an email address?
-   Can I get his contact details?
-   Is there a WhatsApp number?
-   Where can I send a message?
-   How do I get in touch?

**Response key:** `contact_information_response`

## P. Upatikanaji na nafasi za kazi

**Intent ID:** `availability_opportunities`

-   Unapatikana kwa kazi?
-   Unatafuta internship?
-   Unapokea kazi?
-   Unaweza kufanya project?
-   Una nafasi ya kushirikiana?
-   Unaweza kushirikiana na mimi?
-   Are you available for work?
-   Are you open to opportunities?
-   Are you looking for an internship?
-   Can we collaborate?
-   Are you available for a project?
-   Can I work with you?
-   Are you accepting freelance work?
-   Can we partner?

**Response key:** `availability_opportunities_response`

**Tahadhari:** Hali ya sasa ya internship, kazi au ushirikiano lazima
ithibitishwe kabla ya assistant kutoa jibu la moja kwa moja.

## Q. Maoni, ushauri na mapendekezo

**Intent ID:** `advice_request`

-   Unaonaje?
-   Unanishauri nini?
-   Nifanye nini?
-   Unadhani ni sawa?
-   Una maoni gani?
-   Ungependekeza nini?
-   Nipe ushauri
-   Naomba mawazo yako
-   Unafikiri vipi kuhusu hili?
-   What do you think?
-   What's your opinion?
-   What do you suggest?
-   What would you recommend?
-   What should I do?
-   Give me some advice
-   Any suggestions?
-   Do you think it's a good idea?
-   What is your take on this?

**Response key:** `advice_request_response`

## R. Kukubali, kukataa na kutokuwa na uhakika

**Intent ID:** `agreement_disagreement`

-   Ndio
-   Ndiyo kabisa
-   Sawa
-   Sawa kabisa
-   Nakubaliana
-   Uko sahihi
-   Ni kweli
-   Kabisa
-   Exactly
-   True
-   I agree
-   That's right
-   Correct
-   Of course
-   Hapana
-   Sio hivyo
-   Sidhani
-   Sikubaliani
-   Si kweli
-   Not really
-   I don't agree
-   That's not correct
-   Maybe
-   Labda
-   Inawezekana
-   Sina uhakika
-   Sijui
-   I'm not sure
-   I don't know
-   Could be
-   Perhaps

**Response key:** `agreement_disagreement_response`

**Tahadhari:** "Ndiyo" na "hapana" mara nyingi hutegemea swali
lililotangulia. Zitumike pamoja na conversation context, si kama intent
kamili kila wakati.

## S. Shukrani na kuthamini

**Intent ID:** `gratitude`

-   Asante
-   Nashukuru
-   Ahsante sana
-   Shukrani
-   Umenisaidia
-   Nashukuru kwa msaada
-   Thanks
-   Thank you
-   Thank you so much
-   Thanks a lot
-   Much appreciated
-   I appreciate it
-   That helps
-   You're helpful
-   Big thanks
-   Ubarikiwe
-   Mungu akubariki

**Response key:** `gratitude_response`

## T. Kuomba radhi na kusamehe

**Intent ID:** `apology`

-   Samahani
-   Pole
-   Naomba radhi
-   Nisamehe
-   Sorry
-   I'm sorry
-   My apologies
-   I didn't mean that
-   Sorry about that
-   Forgive me
-   Hakuna shida
-   Usijali
-   It's okay
-   No worries
-   Never mind
-   Don't worry about it

**Response key:** `apology_response`

## U. Kuaga na kumaliza mazungumzo

**Intent ID:** `farewell`

-   Kwa heri
-   Tutaonana
-   Tuonane baadaye
-   Baadaye
-   Nimeondoka
-   Nakuacha sasa
-   Usiku mwema
-   Siku njema
-   Safari njema
-   Bye
-   Goodbye
-   See you
-   See you later
-   Talk to you later
-   Catch you later
-   Good night
-   Have a nice day
-   Take care
-   I'm off
-   Gotta go

**Response key:** `farewell_response`

## V. Kuomba ufafanuzi / kutokuelewa

**Intent ID:** `clarification_request`

-   Sijaelewa
-   Una maana gani?
-   Unaweza kueleza zaidi?
-   Eleza vizuri
-   Rudia tena
-   Sema tena
-   Unaweza kufafanua?
-   Hiyo ina maana gani?
-   Unamaanisha nini?
-   Sielewi unachosema
-   What do you mean?
-   I don't understand
-   Can you explain?
-   Explain that again
-   Could you clarify?
-   Say that again
-   Can you elaborate?
-   What does that mean?
-   I didn't get that
-   Please make it clearer

**Response key:** `clarification_response`

## W. Kuomba kurudia au kubadilisha lugha

**Intent ID:** `language_and_repetition`

-   Jibu kwa Kiswahili
-   Tumia English
-   Can you speak English?
-   Ongea Kiswahili
-   Change to English
-   Tafadhali tumia Kiswahili
-   Rudia kwa Kiingereza
-   Translate that
-   Tafsiri kwa Kiswahili
-   What is that in English?
-   Nielezee kwa lugha rahisi
-   Use simple language
-   Make it simple
-   Explain in Swahili
-   Can you repeat in English?

**Response key:** `language_and_repetition_response`

## X. Kuendeleza mazungumzo

**Intent ID:** `conversation_continuation`

-   Halafu?
-   Kisha?
-   Endelea
-   Tuendelee
-   Niambie zaidi
-   Nini kingine?
-   Kuna zaidi?
-   Endelea kueleza
-   Sawa, halafu?
-   Okay, go on
-   Tell me more
-   What else?
-   And then?
-   Continue
-   Go ahead
-   I'm listening
-   Interesting, continue
-   Is there more?
-   Can you tell me more about that?

**Response key:** `conversation_continuation_response`

## Y. Kuuliza swali la kufuatilia

**Intent ID:** `follow_up_question`

-   Kwa nini?
-   Vipi?
-   Inakuwaje?
-   Una maana gani hapo?
-   Kwa mfano?
-   Unaweza kutoa mfano?
-   Na sababu ni nini?
-   How come?
-   Why is that?
-   How does that work?
-   Can you give an example?
-   For example?
-   What makes you say that?
-   How so?
-   What do you mean by that?

**Response key:** `follow_up_response`

**Tahadhari:** Hizi hutegemea sana ujumbe uliotangulia. Lazima engine
ihifadhi `previousIntent`, mada na jibu lililotangulia.

## Z. Sifa, pongezi na utani

**Intent ID:** `compliment_and_joking`

-   Umeweza
-   Vizuri sana
-   Upo vizuri
-   Wewe noma
-   Safi sana
-   Una akili
-   Hiyo kali
-   Umenifurahisha
-   Good job
-   Well done
-   You're smart
-   That's impressive
-   Nice one
-   You're funny
-   Haha
-   Hahaha
-   Lol
-   Lmao
-   Unatania?
-   Are you joking?
-   Just kidding
-   Natania tu
-   Usichukulie serious

**Response key:** `compliment_and_joking_response`

## AA. Hisia na hali ya moyo

**Intent ID:** `emotional_expression`

-   Nimefurahi
-   Nimechoka
-   Nimekasirika
-   Nimechanganyikiwa
-   Nimekata tamaa
-   Nimefurahi sana
-   Leo sijisikii vizuri
-   Nina stress
-   Nimefurahishwa na hili
-   I'm happy
-   I'm tired
-   I'm upset
-   I'm confused
-   I'm frustrated
-   I'm excited
-   I'm stressed
-   I feel great
-   I'm not feeling well
-   This makes me happy
-   I'm disappointed

**Response key:** `emotional_expression_response`

**Tahadhari:** Assistant ijibu kwa huruma na kwa kiwango kinachofaa.
Isitoe madai ya kitaalamu au diagnosis.

## AB. Kuulizia muda na tarehe

**Intent ID:** `date_time_smalltalk`

-   Leo ni siku gani?
-   Tarehe ngapi leo?
-   Saa ngapi?
-   What time is it?
-   What's today's date?
-   What day is it today?
-   Ni siku gani kesho?
-   Kesho ni tarehe ngapi?
-   How long until tomorrow?
-   Ni muda gani sasa?

**Response key:** `date_time_response`

**Tahadhari:** Usijibu muda wa sasa kwa kubuni. Ikiwa mfumo hauna saa ya
kifaa au data ya muda, sema hauwezi kuthibitisha.

## AC. Mada za kawaida za maisha

**Intent ID:** `daily_life_smalltalk`

-   Maisha yakoje?
-   Mambo ya mjini?
-   Hali ya hewa ikoje?
-   Leo kuna nini?
-   Weekend yako imekuwaje?
-   Una mipango gani?
-   Una shughuli gani leo?
-   What are you up to?
-   Any plans for today?
-   How was your weekend?
-   What's happening today?
-   How's your week going?
-   Busy today?
-   What are you doing?
-   Kuna jipya lolote?

**Response key:** `daily_life_smalltalk_response`

## AD. Kuulizia mapendeleo

**Intent ID:** `preferences`

-   Unapenda nini?
-   Unapendelea nini?
-   Kitu gani unapenda zaidi?
-   Una hobby gani?
-   Unapenda muziki?
-   Unapenda michezo?
-   What do you like?
-   What's your favourite?
-   What are your interests?
-   Do you like music?
-   What do you enjoy doing?
-   What's your hobby?
-   Which one do you prefer?

**Response key:** `preferences_response`

**Tahadhari:** Assistant itofautishe mapendeleo ya assistant na
mapendeleo ya Mudhihir. Isibuni mapendeleo binafsi ambayo hayajawekwa
kwenye knowledge base.

## AE. Kuulizia maana ya neno au dhana

**Intent ID:** `definition_request`

-   Neno hili lina maana gani?
-   Hii ni nini?
-   Unaweza kufafanua hii?
-   Maana ya project ni nini?
-   Backend ni nini?
-   What does this mean?
-   Define this term
-   What is a project?
-   Explain this concept
-   What does this word mean?
-   Can you define it?
-   Meaning of portfolio
-   What is backend development?

**Response key:** `definition_response`

## AF. Kuulizia tovuti na navigation

**Intent ID:** `portfolio_navigation`

-   Nifikeje kwenye portfolio?
-   Naweza kuona sehemu ya projects?
-   Nipe link ya portfolio
-   Website yako iko wapi?
-   Nifungue wapi?
-   Where can I see your portfolio?
-   Show me the projects section
-   How do I navigate this website?
-   Where is the about section?
-   Where can I find your skills?
-   Take me to contact
-   Open the portfolio

**Response key:** `portfolio_navigation_response`

## AG. Maswali kuhusu uwezo wa kujifunza / kumbukumbu

**Intent ID:** `assistant_learning_limits`

-   Unaweza kujifunza?
-   Unaweza kukumbuka tulichoongea?
-   Unakumbuka mazungumzo yetu?
-   Ukikosea unajirekebisha?
-   Unaweza kujifunza kutoka kwangu?
-   Can you learn new things?
-   Do you remember our conversation?
-   Can you remember me?
-   Do you improve over time?
-   Can I teach you something?
-   Can you update your knowledge?

**Response key:** `assistant_learning_limits_response`

**Tahadhari:** Eleza ukweli wa mfumo. Usidai kuwa unajifunza moja kwa
moja kutoka kwa kila mtumiaji ikiwa data haijahifadhiwa na kuongezwa
kwenye training files na developer.

## AH. Kuthibitisha kama assistant inaelewa

**Intent ID:** `understanding_check`

-   Umenielewa?
-   Unaelewa ninachosema?
-   Umenipata?
-   Unaelewa?
-   Do you understand?
-   Did you get that?
-   Are you following?
-   Am I making sense?
-   You get me?
-   Is that clear?

**Response key:** `understanding_check_response`

## AI. Kuomba jibu fupi au refu

**Intent ID:** `response_style_request`

-   Kwa kifupi
-   Eleza kwa ufupi
-   Nipe maelezo zaidi
-   Eleza kwa undani
-   Usizunguke sana
-   Jibu moja kwa moja
-   Give me a short answer
-   Explain in detail
-   Be brief
-   Keep it simple
-   Give me more details
-   Explain step by step
-   Just the answer
-   Don't make it too long

**Response key:** `response_style_response`

## AJ. Kuomba mfano

**Intent ID:** `example_request`

-   Nipe mfano
-   Toa mfano
-   Mfano mmoja
-   Naomba mfano halisi
-   Una mfano?
-   Give me an example
-   Show me an example
-   Can you demonstrate?
-   Give me a real-life example
-   Show a practical example
-   For instance?

**Response key:** `example_response`

## AK. Kuomba hatua za kufanya jambo

**Intent ID:** `how_to_request`

-   Nafanyaje?
-   Nianzie wapi?
-   Hatua zake ni zipi?
-   Nawezaje kufanya hivyo?
-   Nifanyeje sasa?
-   Nielekeze hatua kwa hatua
-   How do I do that?
-   How can I start?
-   What are the steps?
-   Walk me through it
-   Guide me step by step
-   How can I get started?

**Response key:** `how_to_response`

## AL. Kuthibitisha au kuhoji jibu

**Intent ID:** `answer_challenge`

-   Una uhakika?
-   Una uhakika na hilo?
-   Hiyo ni kweli?
-   Umeipata wapi hiyo taarifa?
-   Una ushahidi?
-   Sidhani kama ni sahihi
-   Are you sure?
-   Is that correct?
-   How do you know?
-   What's your source?
-   Can you verify that?
-   I don't think that's right
-   That doesn't sound correct

**Response key:** `answer_challenge_response`

------------------------------------------------------------------------

## 4. Muundo wa JSON unaopendekezwa

Tumia muundo mmoja unaofanana katika mafaili yote ya intent. Mfano:

``` json
{
  "schemaVersion": 1,
  "category": "assistant_help",
  "intents": [
    {
      "id": "assistant_capabilities",
      "description": "Questions about what the assistant can help with",
      "patterns": [
        "Wewe unaweza kunisaidia nini?",
        "Unaweza kufanya nini?",
        "What can you help me with?"
      ],
      "keywords": [
        "unaweza",
        "kunisaidia",
        "what can you do",
        "capabilities"
      ],
      "response_key": "assistant_capabilities_response",
      "requires_context": false,
      "priority": 70
    }
  ]
}
```

### Maana ya fields

  -----------------------------------------------------------------------
  Field                               Maelezo
  ----------------------------------- -----------------------------------
  `schemaVersion`                     Toleo la muundo wa JSON

  `category`                          Jina la kundi la intents kwenye
                                      faili

  `id`                                Intent ID ya kipekee

  `description`                       Maelezo ya maana ya intent

  `patterns`                          Sentensi halisi zinazoweza kutumiwa
                                      na mtumiaji

  `keywords`                          Maneno ya kusaidia kutambua intent

  `response_key`                      Kitambulisho cha jibu kwenye
                                      response data

  `requires_context`                  Kama utambuzi unahitaji mazungumzo
                                      yaliyotangulia

  `priority`                          Kipaumbele cha intent wakati
                                      intents zinafanana
  -----------------------------------------------------------------------

**Kanuni:** `id` lazima iwe ya kipekee ndani ya mfumo mzima.
`response_key` lazima ilingane na jibu lililopo kwenye response data.

------------------------------------------------------------------------

## 5. Muundo wa majibu (responses)

Majibu yanaweza kuhifadhiwa tofauti, mfano `responses.json`:

``` json
{
  "responses": {
    "assistant_capabilities_response": {
      "sw": [
        "Naweza kukusaidia kupata taarifa kuhusu Mudhihir, kuelewa portfolio yake na kujua kuhusu miradi na ujuzi wake."
      ],
      "en": [
        "I can help you learn about Mudhihir, explore his portfolio, and understand his projects and technical interests."
      ]
    },
    "request_assistance_response": {
      "sw": [
        "Bila shaka. Niambie unahitaji msaada kuhusu jambo gani?"
      ],
      "en": [
        "Of course. Tell me what you need help with."
      ]
    }
  }
}
```

Majibu yawe: - Sahihi na yanayotokana na taarifa zilizothibitishwa. -
Yanayolingana na lugha ya mtumiaji inapowezekana. - Yenye sauti ya
kirafiki na ya kawaida. - Yasiyodai uwezo ambao assistant haina. - Yenye
swali la kufuatilia pale maelezo hayatoshi.

------------------------------------------------------------------------

## 6. Kutofautisha intents zinazofanana

Baadhi ya phrases zinaweza kuonekana sawa lakini zina nia tofauti.
Mifano:

  ------------------------------------------------------------------------------
  Mtumiaji anasema        Intent inayowezekana           Sababu
  ----------------------- ------------------------------ -----------------------
  Unaweza kunisaidia      `assistant_capabilities`       Anaulizia uwezo wa
  nini?                                                  assistant

  Nina shida              `request_assistance`           Anaomba msaada bila
                                                         kueleza tatizo

  Nina shida na Mudhihir  `mudhihir_support`             Tatizo linamhusu
                                                         Mudhihir

  Anajihusisha na nini?   `professional_overview`        Anaulizia shughuli za
                                                         Mudhihir

  Project ni nini?        `definition_request`           Anaulizia maana ya
                                                         project

  Portfolio yake inahusu  `project_portfolio_overview`   Anaulizia portfolio ya
  nini?                                                  Mudhihir

  Upo?                    `availability_check`           Anaangalia kama
                                                         assistant yupo

  Umenielewa?             `understanding_check`          Anathibitisha kama
                                                         ujumbe umeeleweka

  Sawa                    Context-dependent              Inaweza kuwa kukubali,
                                                         kufunga mada au
                                                         kuendelea

  Kwa nini?               Context-dependent              Inahitaji kujua jibu au
                                                         mada iliyotangulia
  ------------------------------------------------------------------------------

Ikiwa intent mbili zina confidence inayokaribiana, assistant iulize
swali la ufafanuzi badala ya kubahatisha.

------------------------------------------------------------------------

## 7. Lugha mchanganyiko, misimu na spelling variants

Watu wanaweza kuchanganya lugha ndani ya sentensi moja:

-   Bro, unaweza kunisaidia?
-   Hey, nina swali.
-   Niko confused kidogo.
-   Hiyo project iko vipi?
-   Naomba more details.
-   Can you nielezee?
-   Sawa, let's continue.
-   Hii kitu inafanya kazi how?
-   Nipe quick explanation.
-   Kuna issue nataka tu-discuss.
-   Mambo, how are you?
-   Nimekwama kwenye project yangu.
-   Unaweza kun-guide?
-   Hiyo ni interesting sana.
-   By the way, una project gani?
-   Actually, nina swali lingine.
-   Anyway, tuendelee.
-   That's poa.
-   Nice, nimekupata.
-   No worries, endelea.

**Mapendekezo ya normalization:** - Badilisha herufi kubwa na ndogo kuwa
format moja kwa matching. - Ondoa spaces zilizozidi. - Shughulikia
punctuation bila kuharibu maana. - Hifadhi original phrase kwa ajili ya
reference. - Tumia alias au spelling variants pale ambapo watu huzitumia
mara kwa mara. - Usifute maneno muhimu kama `sio`, `si`, `hapana`,
`bila` kwa sababu yanaweza kubadilisha maana.

------------------------------------------------------------------------

## 8. Conversation context

Baadhi ya phrases haziwezi kueleweka vizuri bila ujumbe uliotangulia.

Mifano: - Ndiyo - Hapana - Kwa nini? - Halafu? - Hiyo je? - Na hiyo
nyingine? - Endelea - Nipe mfano - Sijaelewa - Unamaanisha nini? - Vipi
kuhusu hiyo? - Na upande mwingine? - What about that? - Why? - How so? -
And then? - What else?

Engine ihifadhi angalau: - `previousIntent` - `previousTopic` -
`lastAssistantResponse` - `pendingClarification` -
`recentIntentHistory` - `conversationLanguage`

Context isiwe ya kudumu kati ya chats tofauti isipokuwa imekusudiwa
hivyo. Kila conversation iwe na context yake.

------------------------------------------------------------------------

## 9. Confidence na fallback

Mapendekezo ya awali ya confidence:

  Confidence      Uamuzi
  --------------- ------------------------------------------------------
  0.75--1.00      Jibu kwa intent iliyotambuliwa ikiwa hakuna mgongano
  0.45--0.74      Angalia context; ikiwezekana uliza ufafanuzi
  Chini ya 0.45   Tumia fallback na omba mtumiaji afafanue

Threshold hizi ni za kuanzia tu; zipimwe na kurekebishwa wakati wa
testing.

Mifano ya fallback:

**Kiswahili** - Samahani, sijaelewa vizuri. Unaweza kueleza kwa namna
nyingine? - Naomba ufafanue kidogo ili nikusaidie vizuri. - Sina taarifa
ya kutosha kuhusu hilo kwa sasa. - Unaulizia kuhusu Mudhihir, portfolio
yake, au jambo jingine?

**English** - Sorry, I didn't quite understand. Could you rephrase
that? - Could you clarify what you mean? - I don't have enough verified
information about that yet. - Are you asking about Mudhihir, his
portfolio, or something else?

------------------------------------------------------------------------

## 10. Muundo wa mafaili ya training

Muundo unaopendekezwa:

``` text
src/
└── data/
    └── training/
        ├── greetings.json
        ├── small-talk.json
        ├── assistant-identity.json
        ├── assistant-capabilities.json
        ├── assistance-requests.json
        ├── about-mudhihir.json
        ├── professional-overview.json
        ├── education.json
        ├── skills-technology.json
        ├── projects-portfolio.json
        ├── location.json
        ├── contact.json
        ├── availability-opportunities.json
        ├── advice-opinions.json
        ├── agreement-disagreement.json
        ├── gratitude-apology.json
        ├── farewell.json
        ├── clarification-follow-up.json
        ├── language-style.json
        ├── emotions-humour.json
        ├── daily-life.json
        ├── navigation.json
        ├── assistant-learning-limits.json
        └── fallback.json
    └── responses/
        └── responses.json
```

Unaweza kuunganisha mafaili madogo ikiwa project itakuwa rahisi
kuyasimamia kwa pamoja. Usigawanye kwa lazima ikiwa intents ni chache.

------------------------------------------------------------------------

## 11. Checklist ya kuongeza intent mpya

Kabla ya kuongeza intent mpya, hakikisha:

-   [ ] Nimeelewa nia halisi ya mtumiaji.
-   [ ] Intent ID ni ya kipekee.
-   [ ] Category inalingana na maana ya intent.
-   [ ] Nimeongeza patterns kadhaa zenye namna tofauti za kuuliza.
-   [ ] Nimeongeza Kiswahili na English pale inapofaa.
-   [ ] Nimezingatia lugha mchanganyiko na misimu inayotumika.
-   [ ] Nimeongeza keywords zinazosaidia, bila kuzitegemea peke yake.
-   [ ] Nimeweka `response_key` inayolingana na response data.
-   [ ] Jibu lina taarifa sahihi na zilizothibitishwa.
-   [ ] Nimeangalia kama intent inaweza kuchanganywa na nyingine.
-   [ ] Nimejaribu sentensi mpya na sentensi zinazofanana.
-   [ ] JSON inaparse bila syntax error.

------------------------------------------------------------------------

## 12. Testing phrases

Kwa kila intent, jaribu angalau:

1.  Sentensi iliyoandikwa kwenye pattern.
2.  Sentensi yenye maana ileile lakini maneno tofauti.
3.  Swali fupi.
4.  Swali refu.
5.  Kiswahili.
6.  English.
7.  Lugha mchanganyiko.
8.  Sentensi yenye typo ya kawaida.
9.  Sentensi inayofanana na intent nyingine.
10. Follow-up inayotegemea context.

Mfano wa `assistant_capabilities`: - Wewe unaweza kunisaidia nini? -
Naweza kukutumia kwa mambo gani? - What can you help me with? - Bro,
unaeza kusaidia nini? - Unajua kufanya nini hasa? - Unaweza kunisaidia
kwenye project yangu?

Sentensi ya mwisho inaweza kuhitaji clarification ikiwa mtumiaji anaomba
msaada wa project yake, badala ya kuulizia uwezo wa jumla.

------------------------------------------------------------------------

## 13. Mipaka ya mfumo

Kwa kuwa MJz AI Assistant ni frontend-only na inatumia data iliyowekwa
ndani ya project:

-   Haitajifunza moja kwa moja kutoka kwa wageni wote wa tovuti.
-   Haiwezi kuandika moja kwa moja kwenye JSON iliyopo GitHub Pages.
-   Mabadiliko ya training data yatahitaji developer kuhariri JSON na
    kufanya commit/push kwenye GitHub.
-   Hakuna majibu yanayopaswa kubuniwa ili kuficha ukosefu wa taarifa.
-   Assistant haipaswi kudai kuwa ni Mudhihir mwenyewe.
-   Taarifa binafsi, location ya makazi na contact details zionyeshwe tu
    ikiwa zimeidhinishwa kuwa za umma.

------------------------------------------------------------------------

## 14. Hitimisho

Training data nzuri haitokani na kuwa na maneno mengi tu. Inahitaji: 1.
Intent zilizoainishwa vizuri. 2. Patterns nyingi zenye maana
inayofanana. 3. Utambuzi wa Kiswahili, English na lugha mchanganyiko. 4.
Context kwa maswali ya kufuatilia. 5. Majibu sahihi na
yaliyothibitishwa. 6. Testing ya sentensi zinazofanana ili kuzuia majibu
yasiyo sahihi.

Tumia document hii kama phrase bank ya kuanzia. Kadri unavyokutana na
namna mpya za watu kuzungumza na assistant, ongeza patterns kwenye
intent sahihi badala ya kuunda intent mpya kwa kila sentensi.
