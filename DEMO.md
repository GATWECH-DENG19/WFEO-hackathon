# Inclusive Mobility: 3-minute demo script

Open the app at the landing page. Keep the browser zoom at 100%.

## 0:00 – The problem and idea (20 s)  [Innovation 15%]
"Most journey apps are built for one kind of user. Inclusive Mobility is one app
that reconfigures itself around how you move, see and hear. No separate versions."

## 0:20 – Wheelchair user (45 s)  [Inclusiveness 20%, Prototype 10%]
1. Scroll to **Live demonstration**. Click **Wheelchair user**.
2. Click **Plan journey**.
3. Point out: the footbridge route is marked **Not suitable** (14 steps), and the
   step-free ramp route is first with its road-works warning.
"Same planner, different result, because the user's needs changed the ranking."

## 1:05 – Blind user (40 s)  [Inclusiveness 20%]
1. Click **Blind user**. The page switches to high contrast and large text.
2. Click **Plan journey**, then **Read aloud**.
"Voice guidance uses the browser's built-in speech. No paid service."

## 1:45 – Deaf user (30 s)  [Inclusiveness 20%]
1. Click **Deaf user**, then **Plan journey**.
2. Point at the on-screen alert banner.
"Every announcement has a visual form. Nothing depends on sound."

## 2:15 – Map, safety and offline (35 s)  [Feasibility 20%, Affordability 15%]
1. Open **Journey planner**, click **Find routes**, then **Show directions**.
   The map shows the route and hazard markers.
2. Open **Safety**. Show the obstacle report form and the community list.
3. In DevTools, set Network to **Offline** and reload. The app still opens.
"Everything is open-source and free, and it works with no signal."

## 2:50 – Close (10 s)  [Engineering 20%]
"Clean separation of context, services and components, tested with automated
accessibility checks on every page. Next step: real routing data and a shared
backend."

## Be honest about limits (say it, do not hide it)
- Routes, hazards and reports are demonstration data.
- Reports are stored on the device until a backend exists.
- Map tiles need a connection the first time an area is viewed.