UPDATE public.entries
SET body = 'Align
Let''s make sure we''re all aligned before starting the next step."
We need to make sure we''re on the same page regarding the new process."',
    translation = '在开始下一步之前，我们要确保大家的步调一致。
我们需要确保对新的流程理解一致。
Aligned在职场中，表示“保持一致”，特别是在讨论团队目标、计划或期望时',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '088ea146-2501-43bd-b2bf-3a7848c7d400';

UPDATE public.entries
SET body = 'chip in
“If you have any ideas, feel free to jump in.”
Share your thoughts
“Please share your thoughts on the new proposal.”
If anyone has additional thoughts, feel free to chip in during the discussion.”',
    translation = '—— 如果你有想法，随时插话。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '77ea3a63-d04a-4eea-b522-d06f17d74f95';

UPDATE public.entries
SET body = 'A：Hi, this is Rachel from GreenTech. Can you hear me all right on your end? I know sometimes phone lines can be tricky, especially if you’re calling from home or a busy spot.
B：Hi Rachel, yes, I can hear you clearly. I actually found a quiet corner at home so there wouldn’t be any distractions. It’s working out fine so far.
A：Perfect, glad to hear that. So how’s your day been so far? I know for me, scheduling calls in the middle of the week can feel a bit non-stop, so I always wonder if candidates had to juggle things around just to make time for the interview.
B：Not too bad — I kept the morning pretty open so I wouldn’t be rushing. I even had time to grab a coffee before this call, so I feel ready. Thanks for asking.',
    translation = 'A：你好，我是GreenTech的Rachel。你那边听得清楚吗？我知道有时候电话线路会有点问题，尤其是如果你在家或者比较嘈杂的地方。
B：你好，Rachel，很清楚。我特意在家找了个安静的角落，这样不会被打扰。到目前为止一切都挺顺利的。
A：太好了，听到这个很放心。那你今天过得怎么样？对我来说，一周中间排电话会议总觉得有点停不下来，我也很好奇候选人是不是需要挪动一些安排，才能空出时间来面试。
B：还不错，我特意把上午的时间空出来，这样就不会太赶。甚至还有时间先去买了杯咖啡，所以现在状态挺好的。谢谢你关心。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '57f581d1-adfb-4552-b286-bd182417031a';

UPDATE public.entries
SET body = 'A：Hey, we haven’t met before, right? I’m Alex, I usually sit over by the window. You must be the new person on the team — welcome aboard! How’s your first week treating you so far?
B：Hi Alex, nice to meet you. Yeah, I just started on Monday. Everyone’s been super welcoming, though I’m still figuring out the systems and tools we use. But overall, it’s been a smooth start.
A：That’s great to hear. I remember when I first joined, it felt like drinking from a firehose, so don’t worry if it takes a little while to get comfortable. Have you had a chance to explore the office or connect with the rest of the team yet?
B：A little bit, yeah. I’ve met most of the team during the project kickoff, and people have been really helpful. I’m still getting used to where everything is — like, I just found the kitchen today.',
    translation = '：嗨，我们之前没见过吧？我是Alex，平时坐窗边那一排。你是新来的同事吧？欢迎加入！第一周感觉怎么样？
B：你好，Alex，很高兴认识你。对，我周一刚入职。大家都特别热情，就是我还在熟悉公司的系统和工具。不过总体来说还挺顺利的。
A：那挺好的。我记得我刚来的时候，感觉信息多到有点招架不住，所以别担心，适应需要点时间。你有机会转转办公室，或者跟团队的同事多接触一下吗？
B：稍微有一点。我在项目启动会上认识了大部分同事，大家都挺帮忙的。我还在熟悉环境，比如说，今天才第一次找到茶水间。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '76918adf-bfbc-46b8-9f62-7bbc31c33cd7';

UPDATE public.entries
SET body = '✅ Sorry, I think the audio cut out for a moment during your last point. Could you repeat that?
✅ It seems the connection isn’t stable on my end. Could you say that again?
✅ I’m having trouble hearing you. Is it possible to speak a bit louder?
✅ Would you mind speaking a bit slower? I want to make sure I get everything.
✅Did you mean the deadline is next Monday, or the Monday after?
✅Sorry, I didn’t quite catch that. Could you say it again?',
    translation = '1️⃣音频中断，请求重复
网络不稳定，提出问题
3️⃣声音太小，请求调大
当对方语速太快影响理解时，这句表达既自然又礼貌。
如果不确定自己听到的信息是否正确，主动提出确认。
如果不想具体说明原因，直接礼貌请求重复即可。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '3be3ebdf-e479-4e89-8b48-ca1eb9b568db';

UPDATE public.entries
SET body = 'Hey , Sorry to hear you''re under the weather! Take it easy and rest up. Don''t worry about_ [task]—I''ll take care of it while you''re off.
Let me know if there''s anything else you need or if you want updates. Get well soon, and hope to see you back soon!
Cheers, _ [Your Name]',
    translation = '嗨 Mike，听说你身体不太舒服，！好好休息，别太勉强自己。客户提案那边你先不用担心，我来处理，你安心休养。
如果你需要我帮忙做其他事情，或者想了解进展，随时告诉我。尽快好，期待你早点回归！',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'd776a03f-1aa2-408f-8f28-dc9f546132c0';

UPDATE public.entries
SET body = 'Hey Mike,
Hope you''re doing well! I was wondering if you have some time this week for an in-person catch-up. I think it would be helpful for us to go over ______(specific task) in person to ensure we''re aligned.
Here are a few time slots that work for me:
Let me know if any of these work for you, or feel free to suggest another time that suits you better. Looking forward to your reply!
嗨 Mike，
以下是我这边方便的一些时间段：',
    translation = '_（时间1）
_（时间2）
希望你一切都好！我在想你这周有没有时间可以线下碰个面聊一下，我们可以一起过一遍第一季度的营销策略，确保我们彼此思路一致。
星期三 下午 3 点到 4 点
星期四 上午 10 点到 11 点
你看看有没有哪个时间段适合你，或者你也可以提出一个对你来说更方便的时间。期待你的回复！',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'b7ce4f6e-3201-4445-a9f7-93cdf6487391';

UPDATE public.entries
SET body = 'Hey Everyone,
I wanted to take a moment to share some of the fantastic progress our team has made recently. Over the past few weeks, we’ve seen significant improvements in several key metrics for __(specific project/task). Here are a few highlights:
•	We’ve increased __(specific metric, e.g. user engagement) by __%.
•	__(Specific metric) is up __ points, thanks to the team’s hard work on __(related task).
•	Our team has also been focused on __(upcoming project/initiative), and the initial results are very promising.
Kudos to @everyone who had a hand in this!
Looking forward to sharing even more progress soon.',
    translation = '我想花一点时间，和大家分享一下我们团队近期取得的一些出色进展。
在过去几周里，我们在“客户留存计划”的多个关键指标上都取得了显著提升。以下是一些亮点：
首先，用户参与度提升了25%，这充分说明了我们优化引导流程的效果。
此外，客户满意度得分提高了8分，这得益于团队在简化客户支持流程方面所做的努力。
最后，我们还重点推动了新的推荐计划，初步成效非常不错——上线第一周内推荐数量就增长了15%。
感谢每一位参与其中的同事！期待很快能和大家分享更多好消息。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'cd448128-213a-4155-8139-d09bfa0fc9d5';

UPDATE public.entries
SET body = 'Uh, it looks like my brain just froze for a moment... Let me double-check my notes right after the call, and I’ll make sure to share the details as soon as possible.
Or I can send a quick follow-up message later today—promise it’ll be a lot more organized than my thoughts right now!',
    translation = '呃……刚刚脑子有点当机了让我稍后开完会再确认一下笔记，我会尽快把具体信息整理出来分享给大家。
或者我也可以稍晚一点发个跟进消息——保证比我现在的思路清晰多了！',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '2f40e665-af58-4083-b28a-0dd7e036909b';

UPDATE public.entries
SET body = 'Hey team, some new feedback just came in from the client, and it might impact a few things we’re currently working on. I think it’d be helpful to do a quick sync to talk through it and realign. I’ve set up a 30-minute call for tomorrow at 2 PM—invite should be in your calendars! Nothing too formal, just want to make sure everyone’s on the same page before we move forward.
Alex（设计师）：Hey Jamie, what’s the main thing we’re trying to sort out in the sync? Just want to prep a bit so I can bring the right stuff.
Jamie：Good call—thanks for asking! The main goal is to go over the latest client feedback and see how it affects the design and delivery timeline. We’ll also clarify any open questions that came up during today’s async comments, and make sure everyone’s clear on action items moving forward. No need for slides or anything—just bring any updates or blockers you’ve got so we can move quickly.
Jamie（项目经理）：
Alex（设计师）：
Jamie：',
    translation = '嘿，大家好，
客户那边刚刚有了一些新的反馈，可能会影响到我们现在在做的一些事情。
我觉得我们需要快速开个小会同步一下，讨论一下这些变化，并重新对齐一下方向。
我已经安排了明天下午2点的一个30分钟会议——大家的日历里应该已经收到邀请了！
不会太正式，主要是想确保我们在推进之前，大家都保持一致。
嘿 Jamie，我们这次 sync 主要是要解决什么问题？我想提前准备一下，带上对的内容。
问得好，谢谢你提这个问题！
我们这次开会的主要目标是一起过一下客户最新的反馈，看看会不会影响设计和交付的时间线。
我们也会理清今天异步留言里提到的一些未解决问题，并确保每个人都清楚接下来要做什么。
不需要准备PPT或其他资料——只要带上你最新的进展或者卡住的点就行，我们可以尽快推进。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'b5319dce-d940-4af4-b1dc-3c7b89b1401b';

UPDATE public.entries
SET body = 'Hey, can you give me access to the shared folder?
I can view the doc but can’t make changes. Can you give me permission to edit?
Hey, I don’t seem to have access to the dashboard—could you check?
Morning! Could you help unlock the access for the reporting tool?',
    translation = '嘿，可以帮我开下共享文件夹的权限吗
我能看文档但不能改。可以给我编辑权限吗？',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'fa66964b-83f1-4e4b-9619-c16134b33595';

UPDATE public.entries
SET body = 'Manager: Hey, do you think we’ll be ready to present by Wednesday?
You: I was actually going to ask—could we push it back to Friday? We’re still finalizing the visuals and I’d rather not rush it.
Manager: Hmm, okay. What’s the main holdup?
You: We’re waiting on feedback from the marketing team. If they get back to us today, we’ll still need a day or two to revise.
Manager: Fair enough. Let’s aim for Friday then. Thanks for the heads-up!
You: Thanks! I’ll make sure everything’s polished by then.',
    translation = '嘿，你觉得我们能在星期三之前准备好汇报吗？
我正想说呢——我们可以推迟到星期五吗？我们还在做最后的视觉稿，我不太想赶工。
嗯，好吧。主要是哪里卡住了？
我们还在等市场部的反馈。如果他们今天能回复，我们也还需要一两天时间修改。
有道理，那我们就定在星期五吧。谢谢你提前说一声！
谢谢！我会确保到时候一切都处理得非常到位。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '0789f370-cf3d-4629-907a-3e128006d1d2';

UPDATE public.entries
SET body = 'A： Hey, just checking in — do you have any updates on the report we discussed last week? Let me know if you’re running into any issues.
B：Thanks for following up! I’ve been working through the main sections, and I’m about 70% done at this point. I’m planning to have a full draft ready by tomorrow afternoon. I’ll make sure to send it over for your review once it’s ready.
A：Sounds good — no rush from my side as long as we stay on track for next week''s deadline. Just let me know if anything unexpected comes up, and we can figure it out together.
B：Got it, I really appreciate your flexibility. I’ll keep pushing forward and will definitely reach out if anything blocks my progress. Thanks again for checking in!
同事A：
你：',
    translation = '嘿，来确认一下，上周讨论的报告有新的进展了吗？如果有遇到什么问题也可以告诉我。
谢谢你的跟进！我这边已经处理完大部分主要内容，目前大概完成了70%。我计划在明天下午前完成一版完整的初稿，到时候会及时发给你审阅。
听起来不错～只要我们能赶上下周的截止时间，我这边就不着急。如果中间有任何突发情况，随时告诉我，我们可以一起解决。
明白了，真的很感谢你的理解和配合。我会继续推进进度，如果有任何卡住的地方，我一定第一时间联系你。再次感谢你的跟进！',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'f56432ed-6965-4659-861c-10dd2f38ada4';

UPDATE public.entries
SET body = 'A：I wanted to update you on something important that came up this week. The client has requested a shift in project priorities, which means instead of focusing on the reporting features first, they now want us to move the dashboard redesign to the top of the list. I know this is a significant change, so I’d like to talk through how we can adjust without losing momentum.
B：Thanks for letting me know. That’s definitely a big change, but it makes sense given the client’s needs. From a timeline perspective, we’ll have to reallocate some resources, and there may be a short delay on the reporting work, but if we realign our tasks quickly, I think we can still meet the overall delivery goals.
A：Exactly, that’s what I was thinking too. Let’s make sure we capture this change properly in the project plan and communicate it clearly to the rest of the team, so everyone understands the revised priorities and can adapt their work accordingly.
B：Absolutely, I’ll draft an updated plan this afternoon and circulate it for review. If we keep the communication open and stay flexible, I’m confident we can manage this transition smoothly and keep the client satisfied.',
    translation = 'A：我需要跟你更新一件本周出现的重要情况。客户要求调整项目的优先级，这意味着我们不再是先做报表功能，而是要把仪表盘的改版放在首位。我知道这是个不小的变化，所以想和你讨论一下，我们该怎么调整，才能在不丢失推进节奏的情况下应对。
B：谢谢你提前告知。这确实是个比较大的变动，但从客户需求的角度来看也合理。就时间安排而言，我们需要重新分配一些资源，报表功能可能会稍微推迟，但只要我们尽快调整任务，我认为还是有机会达成整体交付目标的。
A：没错，我的想法也是这样。我们要确保把这次变更清楚地记录在项目计划里，并且把新的优先级及时传达给团队，让大家能够根据调整安排好工作。
B：完全同意。我会在今天下午起草一版更新的计划并发给大家审阅。如果我们保持沟通顺畅，灵活应对，我有信心能顺利过渡，让客户满意。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'c6494f89-0713-47ee-b0fc-60dfa8d9f5a9';

UPDATE public.entries
SET body = 'Check in
✅也可以说： follow up / see how things are / touch base
例句： I just wanted to quickly check in and see how things are moving along.（我只是想快速跟进一下，看看事情进展得怎么样了。）
Moving along
✅也可以说： progressing / making headway / proceeding
例句： See how things are moving along with the website redesign project.（看看网站重新设计项目的进展情况。）
Need a hand with
✅也可以说： need help with / need assistance / need a lift
例句： He might need a hand with the environment configuration.（他可能在环境配置方面需要一些帮手。）
Sync up with
✅也可以说： touch base with / coordinate with
例句： I will sync up with him right after this.（会后我马上跟他对接一下。）
Stay in sync
✅也可以说： stay aligned / stay on the same page
例句： Make sure we stay in sync as we head toward the deadline.（确保我们在临近截止日期时保持信息同步。）
Keep me posted
✅也可以说： keep me updated / keep me in the loop / let me know
例句： Perfect, keep me posted on that.（太好了，有进展随时跟我说。）',
    translation = '中文： 询问进展 / 跟进
用途： 指非正式地联系某人，询问某事的状态或某人的近况。
中文： 进展 / 推进
用途： 形容项目或任务正在按部就班地进行中。
中文： 需要帮忙 / 需要协助
用途： 表达寻求他人支持的委婉方式。
中文： 和...沟通同步
用途： 指与某人对接信息，确保大家掌握的情况一致。
中文： 保持同步
用途： 强调团队成员之间信息互通，步调一致。
中文： 随时告知我最新情况
用途： 要求对方在事情有新进展时第一时间通知自己。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '8a94b027-8647-4e63-843b-5d318ffe5c40';

UPDATE public.entries
SET body = 'Walking you through
✅也可以说： taking you through / guiding you through
例句： I’ll be walking you through the main points of the new proposal.（我将带领大家梳理一下新方案的要点。）
Kick things off
✅也可以说： get things started / start off / commence
例句： To kick things off, let’s look at our performance last month.（为了开始今天的议程，让我们看看上个月的表现。）
On the same page
✅也可以说： in agreement / aligned / seeing eye to eye
例句： I want to make sure we’re all on the same page regarding the budget.（我想确保大家在预算方面已经达成共识。）
High-level overview
✅也可以说： big-picture summary / broad outline
例句： I’ll give a high-level overview of our Q1 strategy first.（我先给大家做一个第一季度战略的宏观概述。）',
    translation = '中文： 带领大家梳理/讲解
用途： 指一步步向他人解释复杂的计划、流程或文档。
中文： 开始 / 启动
用途： 形象地表示会议或项目的正式开始。
中文： 达成共识 / 目标一致
用途： 确保所有人对某件事的理解和预期是一样的。
中文： 高层面的概览 / 宏观总结
用途： 指不涉及具体细节，只讨论大方向和核心要点的介绍。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '700d8ee2-33d1-4257-b31e-8d78aa003efc';

UPDATE public.entries
SET body = 'Alex: Alright, hey everyone, thanks for joining. I wanted to give the whole team an update on where we stand with the Mobile Banking Redesign Project as we’re officially moving into the next phase. So, umm, as you can see on the slide, we’re currently at about seventy-five percent completion overall. We’ve managed to get some major milestones behind us at this point—umm, specifically the final round of user testing and those initial high-fidelity mockups, which have already been approved. Everything is, well... I’d say it''s generally on track. When we look at our current status compared to the initial OKRs, we’re actually right where we need to be on the user engagement metrics. We’ve seen some really strong progress in UI and UX optimization lately, and honestly, the feedback from the beta group has been very encouraging. Umm, moving forward, the focus for our next two-week sprint will be purely on refining the final design prototypes, with a heavy emphasis on streamlining user workflows and, you know, just removing any remaining friction or pain points before the final handoff.
Sarah: Seventy-five percent... okay. That’s a solid run-rate, Alex. I’m glad to see the engagement metrics are hitting the mark. But... I have to ask about the feedback loop. I know that was a bit of a bottleneck for the dev team earlier in the month. Is that still slowing us down, or umm, have we cleared that up?
Alex: Right, exactly. I mean... a faster turnaround time on feedback implementation is something we’ve been actively addressing as a team. We actually implemented a new triage system last week, and it’s already helping a lot. So, while it was an issue before, I’d say we’re perfectly aligned with our delivery goals now.
Sarah: That’s reassuring to hear. Streamlining those workflows is definitely the right move for the next sprint—if the navigation isn''t intuitive, the whole redesign fails. But...umm, you know,  looking ahead... any major risks on your radar that I or the rest of the leadership should be worried about?
Alex: At this stage, I''d say umm,  I’m confident about the creative direction, but... um... we’ll be keeping a very close eye on the technical integration risks. You know, connecting the new UI to the legacy backend is always a bit tricky, and we don''t want any last-minute surprises. We’ve set some new internal goals for the next two weeks specifically to mitigate that, including daily syncs with the engineering lead.
Sarah: Good. I like the proactive approach on the integration side. If that legacy system starts pushing back, let me know immediately so I can pull in more resources from the infrastructure team.
Alex: Will do. For a more detailed breakdown—including the specific bug logs—you can find the full project report in the link I just shared in the chat.
Sarah: Perfect. I''ll take a look at that after the meeting. Nice work so far, Alex.',
    translation = 'Alex： 好了，大家好，感谢参加。随着我们正式进入下一阶段，我想给全组同步一下手机银行界面重设计项目的当前进展。
Alex： 大家请看幻灯片——目前整个项目的整体完成度大约在 75%。到目前为止，我们已经完成了一些重要的里程碑，特别是最后一轮用户测试，以及已经通过审批的初步高保真模型设计。一切……嗯，总的来说都在计划内。对比最初的 OKR，我们在用户参与度指标上完全达到了预期。最近在 UI 和 UX 优化方面进展很大，说实话，测试组的反馈非常令人振奋。接下来两周冲刺的重点将完全放在完善最终设计原型上，我们会重点优化用户工作流，并消除交付前可能存在的摩擦或体验痛点。
Sarah： 75%……好。Alex，这个进度（Run-rate）很稳。我很高兴看到参与度指标达标了。但是……我得问问反馈循环的问题。我知道本月初这对开发团队来说是个瓶颈。现在还会拖进度吗，还是说已经解决了？
Alex： 没错。我的意思是……缩短反馈执行的周转时间确实是我们整个团队一直在积极解决的问题。上周我们启用了一个新的分类处理系统，效果很明显。所以，虽然之前是个问题，但我觉得现在我们已经完全回到了交付轨道上。
Sarah： 听你这么说我就放心了。下个冲刺阶段重点优化工作流绝对是明智的——如果导航不够直观，整个重设计就失败了。但是……展望后续……你现在关注的风险里，有什么是我或者管理层需要担心的吗？
Alex： 在现阶段……听着，我对创意方向很有信心，但是……嗯……我们会严密监控技术集成风险。把新 UI 接入旧的后台系统总是有点棘手，我们不希望在最后关头出现意外。未来两周我们设定了一些内部目标来降低这个风险，包括每天和工程主管进行同步。
Sarah： 好。我喜欢你在集成方面这种先发制人的做法。如果旧系统那边出问题，立刻告诉我，我可以从基础设施团队调动更多资源。
Alex： 没问题。如果需要更详细的拆解——包括具体的 Bug 日志——你可以看我刚才发在聊天框里的完整项目报告。
Sarah： 太好了。会后我会看一下。目前为止做得不错，Alex。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'f3869898-15b0-4431-98a6-837f8ed07dca';

UPDATE public.entries
SET body = 'A：All right, I think that brings us to the end of today’s agenda. We’ve covered all the main points, clarified responsibilities, and agreed on the timeline, so I just want to thank everyone for being so engaged and thoughtful during this session.
B：Yes, I completely agree. It was a very productive discussion, and I especially appreciate how we managed to nail down the action items in a way that leaves no confusion about who is doing what and by when.
A：Exactly, that’s what I was hoping for. I’ll circulate the meeting notes first thing tomorrow morning, and if anyone has further input or new ideas after reflecting on today’s conversation, please feel free to drop them in the group chat so we can keep everything transparent.
B：Sounds perfect. No additional comments from me, just wanted to say I really value how smoothly this meeting went compared to the last one, and I look forward to continuing this momentum in our next session.',
    translation = 'A：好的，我想今天的议程就到这里了。我们已经讨论完所有主要事项，明确了各自的职责，也确定了时间表，所以我想特别感谢大家在这次会议中积极参与并提出了很有价值的意见。
B：是的，我完全同意。这次讨论非常高效，我尤其欣赏我们把行动事项梳理得非常清楚，这样大家就不会再对谁做什么、什么时候做产生任何疑惑。
A：没错，这正是我希望的结果。我会在明天一早把会议纪要发给大家，如果有人在回顾今天的讨论后有新的想法或补充意见，也可以随时发到群聊里，这样大家都能保持信息透明。
B：听起来很完美。我没有其他意见，只是想说这次会议比上次顺畅得多，我非常珍惜这种氛围，也很期待我们能在下次会议中继续保持这样的好势头。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'aecd9119-449e-4151-8d93-f2f5717e511f';

UPDATE public.entries
SET body = 'A：Can everyone hear me now? Perfect. Thanks, Emma, for the introduction. I’m Anna Green, I grew up here in the local community, and now I work on large-scale contracts in the communications field. I’ve been on this committee for a while, and I’m really looking forward to collaborating with all of you.
B：That’s great, Anna, thanks for sharing.
A：All right, let’s circle back to John. John, do we have your audio this time? … Hmm, still silent. You may want to drop out and hop back in. Just for context, John has many years of leadership experience in the tech sector and brings a valuable perspective. Hopefully we’ll get him back online soon.
B：Yeah, classic online meeting problem — even tech leaders aren’t immune to it.
A：Okay, next up is David. David, would you like to go ahead?
B：Thanks. This is actually my second time attending these meetings. Funny enough, last time I joined but didn’t make it into the notes. Hopefully I’ll get counted today.
A：Oh, we’ll make sure of it this time. Please continue.
B：Thanks. I’m a legal advisor at a financial institution, focusing on data protection, privacy, and security. I’m delighted to join virtually, and honestly, it’s reassuring to see even experienced people struggle with these platforms. Glad to be part of this group.',
    translation = 'A：大家现在能听到我了吗？太好了。谢谢Emma的介绍。我是Anna Green，在这个社区长大，现在负责通信领域的大型合同。我已经在委员会待了一段时间，很期待和大家合作。
B：太棒了，谢谢你的分享，Anna。
A：好，我们再回到John。John，你这次音频能正常吗？……嗯，还是没声音。你可能需要先退出再重新进来。顺便说一下，John在技术行业有多年领导经验，会给我们带来很宝贵的视角。希望等下能顺利连上。
B：哈哈，典型的线上会议问题——就连技术负责人也避免不了。
A：好，那我们请David来介绍一下。
B：谢谢。这其实是我第二次参加这个会议。有趣的是，上次我明明参加了，但会议纪要上没写我。希望今天能被算上。
A：别担心，这次一定会写进去。请继续。
B：谢谢。我在一家金融机构担任法律顾问，主要负责数据保护、隐私和安全。很高兴今天能线上加入大家。说实话，看到连资深人士也会在这些平台上卡壳，反而让我觉得挺亲切的。总之，很开心成为这个团队的一员。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '0fa94eae-a146-4285-9142-3fa8cd23d89f';

UPDATE public.entries
SET body = 'A: Hey, we’re all set up in the meeting room—are you coming?
B: Yep, be right there!
A: Cool, we’ll kick off in a sec.
B: Just grabbing my laptop—don’t wait on me.
Don’t wait on me',
    translation = '我们都准备好了，就差你啦，要来吗？
来啦，马上到！
好，那我们马上开始。
我拿下电脑，别等我，直接开始没事！
很地道的说法，意思是“你们可以先开始，不用等我”。听起来比 “don’t wait for me” 更日常',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '05fe4a1d-3ec2-4624-804b-0cd512e403e6';

UPDATE public.entries
SET body = '1️⃣"We finished up a bit earlier today, so I''ll give you back some time. Enjoy the rest of your day and see you at the next meeting!"',
    translation = '我们今儿提前结束了，所以把时间还给你们。 祝你度过愉快的一天，下次会议见！',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '2e696c8c-11f3-4264-b22a-aa33da51ae87';

UPDATE public.entries
SET body = 'Hey Team,
Great job on wrapping up _(Project Name)!
Before we move on, let''s do a quick project debrief to see what worked well and what we could improve for next time. Here''s the plan:
1
Walk through (milestones) and discuss any standout achievements.
2
Identify any challenges we faced and brainstorm solutions.
3
Gather feedback from everyone on the workflow and communication.
@Alice, could you prep
on the major hurdles we encountered?
@John, if you could summarize what we received, that would be super helpful.
If anyone has specific points to add to the agenda, feel free to send them my way before _(deadline).
Looking forward to hearing everyone''s thoughts on how we can optimize for future projects!',
    translation = 'Project A 收尾得非常棒，大家辛苦了！
在我们进入下一个项目之前，想先做一个快速的项目复盘，总结一下哪些地方做得好、还有哪些可以改进的地方。我们的计划如下：
回顾项目的重要里程碑，并讨论一些值得关注的亮点成果。
识别我们遇到的挑战，并一起头脑风暴解决方案。
向大家收集关于工作流程和沟通方面的反馈。
@Alice，你能准备一份我们在项目中遇到的主要难点总结吗？
@John，如果你能整理一下客户的反馈意见，那就太好了。
如果大家有其他想加到议程中的内容，请在12月15日（周五）之前发给我。
期待听到大家的想法，帮助我们在未来的项目中做得更好！',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '55c3312e-2fed-4c52-b88b-ae221032cb6c';

UPDATE public.entries
SET body = '1.“Could you clarify a bit more on [某一点], especially regarding [细节]?”
✅Could you clarify a bit more on how this plan supports our goals, especially regarding sales growth?
What’s the timeline for [任务], and are there any milestones we should be aware of?”
4.“So, just to confirm, are you saying ______(复述你理解的内容)?”
✅“What’s your perspective on the risks associated with this approach?”
✅What’s the timeline for this project, and are there any key deadlines?
.“How do you see this impacting [某方面], particularly in terms of [具体方面]?”
✅How do you see this impacting our budget, especially on resources?',
    translation = '所以，为了确认一下，你是说____吗？
这个任务的时间安排是怎样的？是否有我们需要注意的重要节点？
你觉得这对某个领域会有什么影响？特别是在某个具体因素方面？
你能不能再稍微解释一下...特别是关于...',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '31ebdb29-d3e1-4ca6-81ca-5cb96e7091ab';

UPDATE public.entries
SET body = 'Rachel: Can everyone see my screen? Just wanna make sure it''s working.
Tom: Uh, not really, Rachel. It''s not showing up on my end.
Rachel: Oh no, that''s weird. Let me stop sharing and try again real quick. Hang on!
Rachel (after retrying): Alright, how about now? Is it working?
Tom: Nope, it''s still acting up on my end.
Rachel: No worries! Let''s try something else. Hey Mike, could you jump in and help share the screen for me? I''ll send you the file.
Mike: Sure thing, I''ll pull it up.
Mike (a moment later): Got it! Sharing my screen now. Can everyone see it?
Tom: Yep, looks good on my end now.
Rachel: Awesome. Mike, could you scroll to slide 5? That''s where we left off.
Mike: Sure, one sec... Here we go! Let me know if you need me to zoom in or adjust anything.
11',
    translation = 'Rachel：大家能看到我的屏幕吗？确认一下）
（Tom：额，我这边看不到你的屏幕。）
Rachel：哦，不好意思，怪了，我先停止共享再试试，稍等哈！）
Rachel：好啦，现在呢？能看到吗？）
（Tom：还是不行，我这边还是有问题。）
Rachel：没事！我们换个方法。Mike你能帮忙共享一下屏幕试试吗？我现在把文件发给你。）
Mike：好的，我来打开。）
Mike： 有了！我现在共享，大家能看到吗？）
Tom：厉害了，我这边能看到了。）
Rachel：优秀，Mike，你能调动到第5页吗？我们刚停在那。）
Mike：好了！如果需要放大或调整告诉我。）',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '95d7112e-7a4f-430e-935a-28562d0de1ff';

UPDATE public.entries
SET body = '1. You''re on mute.
“Hey, I think you’re on mute.”
2.“There’s a bit of an echo—maybe try using headphones?”
“There’s a bit of an echo—maybe try using headphones?”
3.You''re breaking up. / Your audio keeps cutting out.
“Sorry, you’re breaking up—could you repeat that?”
4. Your screen is frozen.
“I think your screen is frozen—maybe try restarting the share?”
5. You''re lagging a bit.
“You’re lagging a bit—turning off the camera might help.”
On mute
也可以说：your mic is muted, you’re on mute
Sorry, I was on mute.
Echo
也可以说：I’m hearing myself, there''s an echo
I think someone’s not using headphones—I''m getting an echo.
Breaking up / Cutting out
也可以说：your audio’s choppy, you''re cutting in and out
You’re breaking up a bit—could you repeat that?
Frozen
也可以说：your screen is frozen
You’re frozen on my screen—can you hear us?
Lagging
也可以说：there’s a lag, it’s laggy
Your video is lagging behind your voice.
Out of sync
也可以说：audio and video are not synced
Your lips are moving but the sound’s not matching—looks out of sync.
Reconnect
也可以说：drop and rejoin, try reconnecting
I’ll reconnect and see if that fixes it.
Drop off / Got dropped
也可以说：disconnected, lost connection
Looks like Sarah got dropped—let’s give her a minute.
Low bandwidth
也可以说：weak internet, unstable connection
You might be on low bandwidth—it’s affecting your video.
Mic issues
Camera isn’t working
也可以说：camera''s off, can’t start video
My camera isn’t working today—I’ll just be on audio.
No audio input
也可以说：audio’s not coming through
I think your mic is on, but there’s no audio input.
Glitch
也可以说：weird bug, little tech hiccup
Sorry, just a glitch—should be working now.
Tech issues
也可以说：technical difficulties, tech trouble
Sorry for the delay—just had some tech issues.
Device not responding
也可以说：frozen device, unresponsive
My laptop’s not responding—I might need to restart.
Audio delay
也可以说：laggy audio, sound is delayed
There’s a bit of an audio delay on your end.
System crash
也可以说：the system crashed, app crash
Sorry, my Zoom just crashed—I’m back now.
Reboot
也可以说：restart your system
Try rebooting your laptop—that might fix the issue.
Troubleshoot
也可以说：debug, figure out the issue
Let me troubleshoot this and get back to you.',
    translation = '你没有开麦
嘿，你可能没开麦。
你好像有点回声，试试看戴耳机？
好像有点回声，试试看戴耳机？
你声音有点卡 / 总是断断续续
不好意思，声音有点卡，能再说一遍吗？
你的屏幕卡住了
你屏幕好像卡了，重开一下共享试试看？
你那边有点延迟
你这边有点延迟，关掉摄像头可能会好一些。
麦克风没开，对方听不到你说话。
不好意思，我刚刚麦克风没开。
回声，对方或自己能听到重复的声音。
我感觉有人没戴耳机，我这边有回声。
声音断断续续，信号不好或网络不稳导致的语音中断。
你这边声音断了，能再说一遍吗？
画面卡住，视频定格不动了。
你这边画面卡住了，能听见我们说话吗？
延迟或卡顿，通常指画面或声音滞后。
你的视频比声音慢了一拍。
音画不同步，说话和嘴型对不上。
你嘴在动但声音没跟上，音画不同步。
重新连接，网络或设备出问题时的常用应对方式。
我重新连一下，看看能不能好点。
掉线、被系统自动踢出会议。
Sarah好像掉线了，咱们等她一下。
网络带宽不足，可能导致卡顿或音画不清晰。
你这边可能网络带宽不足，影响了视频质量。
摄像头坏了或打不开，导致画面无法显示。
我今天摄像头坏了，只能用语音参会。
没有声音输入，别人听不到你。
你麦开着，但没声音传过来。
小故障、小bug，通常是暂时性的技术问题。
不好意思，小故障，现在应该好了。
技术问题的总称，可以用于不明确的问题情况。
不好意思，我刚刚遇到点技术问题。
设备无响应，点了没反应、卡死的状态。
我电脑卡住了，可能得重启一下。
音频延迟，说话和听到之间有明显滞后。
你这边声音有点延迟。
系统崩溃，通常指电脑或软件突然关掉或死机。
不好意思，我的Zoom崩了，现在重新进来了。
重启设备，常用于解决各种临时故障。
重启一下电脑，可能就好了。
排查故障，尝试找出问题并解决。
我先排查一下问题，等下回你。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'f378dc79-d62d-4845-a822-e7f38ab0d4dc';

UPDATE public.entries
SET body = 'Before we dive into today''s agenda, i''d like to quickly introduce ______(姓名), who is joining us as the ______ (职位) for this project.
She/He will be your go-to person for any questions or concerns related to ______ (业务)
She/He has tons of experience in ______（领域) , which will be crucial for ______（业务目标) . Very excited to have him/her on board.
If you have any questions or need support, feel free to reach out to him/her directly, or let me know, and I''ll help connect you!',
    translation = '在我们正式开始今天的议程之前，我想先简单介绍一下John Smith，他将作为本项目的项目经理加入我们的团队。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'd68d4e32-13ef-4635-b956-1dac3ab3853b';

UPDATE public.entries
SET body = 'Good afternoon, everyone!
The purpose of today’s meeting is to ensure we’re all aligned on the Q1 deliverables for our app redesign project.
We’ll go over the current progress, discuss any blockers, and make sure we’re on track for our next deadline on January 15th.
If there’s anything specific you’d like to address, feel free to bring it up during the discussion.',
    translation = '下午好，各位！
今天会议的目的是确保我们在应用重设计项目的第一季度交付内容上达成一致。
我们会一起回顾当前的进展情况，讨论目前遇到的阻碍，并确认我们是否能按时完成下一个截止节点（1月15日）。
如果大家有任何特别想讨论的问题，也欢迎在会议过程中提出来。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '71991def-3f7e-4412-ba4d-46477f5292a8';

UPDATE public.entries
SET body = 'Hi everyone, thanks for joining today! I hope you’re all doing well.
Let’s dive right in—today’s meeting is all about finalizing the Q1 marketing strategy.
Here’s what we’ll cover:
1.Reviewing the current campaign performance
2.Discussing budget allocation for Q1
3.Setting key milestones for the next month We’ll aim to wrap up by 4:00 PM, so let’s get started.
以下是我们今天的议程：',
    translation = '大家好，感谢今天来参加会议！希望大家一切都好。
我们直接进入正题——今天的会议重点是敲定第一季度的市场营销策略。
1 回顾当前的营销活动表现
2 讨论第一季度的预算分配
3 制定接下来一个月的关键里程碑
我们争取在下午4点前结束会议，那现在就开始吧！',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = '9077ddf5-3770-494e-b543-47b3509479b1';

UPDATE public.entries
SET body = 'PM（项目经理）：Alright, let’s do a quick round of introductions before we dive in. Rachel, do you wanna go next?
你：Sure, happy to! Hi everyone, I’m Rachel – I just joined the team this week as a content writer. Really excited to be here and to get started on the project with you all.
A bit about my role—I’ll mainly be working on content-related tasks like user-facing copy and internal docs. I’ll also support the team with any written communication that could use a bit of polishing.
If anyone ever needs a second pair of eyes on their content, feel free to reach out.
Really looking forward to working with you!',
    translation = '项目经理：我们开始前快速做个自我介绍轮换吧。Rachel，你要不要接着来？
你：当然，乐意之至！大家好，我是Rachel，我这周刚加入团队，担任内容撰稿人。很高兴来到这个项目，也很期待跟大家一起开始合作。
简单介绍一下我的工作内容——我主要负责内容相关的任务，比如面向用户的文案和内部文档。我也会协助团队处理一些需要润色的书面沟通内容。
如果有人需要帮忙看一眼文案或者内容，随时欢迎来找我。
很期待和大家合作！',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'ecdc7153-4308-444c-8d95-2f2ab653b9eb';

UPDATE public.entries
SET body = 'Hi team, great to see everyone here today!
This is going to be a brainstorming session for increasing customer retention.
The goal is to come up with as many ideas as possible to address low engagement in our loyalty program.
No idea is too big or small, so feel free to think outside the box!
To get us started, I’d like to quickly outline the context: customer retention rates have dropped by 5% over the last quarter, and we need creative ways to bring this back up.',
    translation = '大家好，很高兴今天见到大家！
这次会议将是一次关于提升客户留存率的头脑风暴。
我们的目标是尽可能多地提出点子，来应对我们忠诚度计划中客户参与度偏低的问题。
不管点子大小都欢迎，大家可以大胆发想、跳出框架思考！
先简单说下背景：我们在上一季度的客户留存率下降了5%，现在我们需要一些有创意的方法来扭转这个趋势。',
    summary = NULL,
    revision = revision + 1,
    updated_at = now()
WHERE owner_id = 'cfccd4fd-4671-4450-a005-f16d7f212712'::uuid
  AND kind = 'vocabulary'
  AND id = 'd89515c9-7d84-44c1-a9ec-f7779f459f51';
