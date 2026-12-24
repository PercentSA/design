import { p, type DocPage } from "../page";

export const pages: DocPage[] = [
  p(
    "kanban",
    "Kanban",
    "boards",
    "Kanban",
    ["KanbanExample", "KanbanWorkBoardExample"],
    "Columns of cards for a workflow. A column can have a `summary`: a line under its title, over the cards, that stays while the column scrolls (a total, a short note; you format it, and in `loading` a skeleton line takes its place). Drag a card with the mouse, or use its Move menu with the keyboard, touch or a screen reader; every move is announced. When the data sets the order in a column (a date, a priority), give `reorder={false}`: cards move between the columns only, and the whole column is the drop target. For a work board (orders, tickets, jobs) leave out `onMove`: there is no drag and no Move menu, and the actions are the content of `renderCard`. Each column can have a server `count` (`null` shows an ellipsis until it is known), a `state` (`loading` shows two skeleton cards on the first read; `error` shows the error and “Try again”, and the loaded cards stay above it), its own `empty` text, and pages: with `hasMore` a “Load more” button ends the column and the next page also loads by itself, once per page, when the end scrolls into view. `fill` makes the board as high as its parent with each column scrolling by itself; `columnWidth=\"fill\"` shares the width (at least 14rem) and the row scrolls sideways when the columns do not fit; `phone=\"switch\"` shows one column below 768 px with a switch (title and count) that scrolls in its own box, and `column` with `onColumnChange` lets the app keep the shown column in the address; `density=\"compact\"` tightens the cards. A column with no cards now shows “No items” (before, nothing).",
    "أعمدة من البطاقات لسير العمل. يمكن أن يكون للعمود `summary`: سطر تحت عنوانه وفوق البطاقات يبقى ظاهرًا عند تمرير العمود (مجموع أو ملاحظة قصيرة؛ أنت تنسّقه، ويحل محله سطر هيكلي في `loading`). اسحب البطاقة بالفأرة، أو استخدم قائمة «نقل» فيها بلوحة المفاتيح أو اللمس أو قارئ الشاشة؛ ويُعلَن كل نقل. وإذا كانت البيانات تحدد الترتيب داخل العمود (تاريخ أو أولوية) فأعطِ `reorder={false}`: تنتقل البطاقات بين الأعمدة فقط، والعمود كله مكان الإفلات. للوحة عمل (طلبات أو تذاكر أو مهام) احذف `onMove`: لا سحب ولا قائمة «نقل»، والإجراءات جزء من محتوى `renderCard`. يمكن لكل عمود `count` من الخادم (تعرض `null` علامة حذف حتى يُعرف)، و`state` (يعرض `loading` بطاقتين هيكليتين عند القراءة الأولى؛ ويعرض `error` الخطأ وزر «حاول مرة أخرى» وتبقى البطاقات المحمّلة فوقه)، ونص `empty` خاصًا به، وصفحات: مع `hasMore` يُختم العمود بزر «تحميل المزيد» وتُحمَّل الصفحة التالية تلقائيًا، مرة لكل صفحة، حين تظهر نهاية العمود. يجعل `fill` اللوحة بارتفاع أصلها ويمرّر كل عمود نفسه؛ ويقسّم `columnWidth=\"fill\"` العرض (14rem على الأقل) ويتمرر الصف أفقيًا إن لم تتسع الأعمدة؛ ويعرض `phone=\"switch\"` عمودًا واحدًا تحت 768 بكسل مع مبدّل (العنوان والعدد) يتمرر في صندوقه، ويتيح `column` مع `onColumnChange` أن يحفظ التطبيق العمود المعروض في العنوان؛ ويضغط `density=\"compact\"` البطاقات. العمود بلا بطاقات يعرض الآن «لا توجد عناصر» (كان لا يعرض شيئًا).",
  ),
  p(
    "week-grid",
    "WeekGrid",
    "boards",
    "WeekGrid, type WeekGridCell, type WeekGridDay, type WeekGridRow",
    ["WeekGridExample"],
    "Time per row and day of a week, typed into the cells, with a total for each row, each day and the week. You give `rows`, the 7 `days` (`today`, `off`) and `cells` by row id and date, in minutes; a cell can have a `mark` (a sign with its own shape per tone, and its words), a `note` (a sign; the words and the note show in a tooltip), `readOnly` and `invalid`. `onChange(rowId, date, minutes)` is called when the focus leaves a cell (null: emptied): update `cells` in that call, also when you save to a server, or the old value shows until the answer; when the server refuses, put the old value back and say why, because the typed text goes. A cell reads the same forms as `DurationInput`, up to 24:00; a text that cannot be read stays with an error and changes nothing. Tab goes from field to field, and Alt+Enter opens the details (`onOpen`; without it, the mark and the note). The arrows move between the cells that can change (left and right follow the direction of the page; inside a text they move the cursor until its end), Enter goes down and Escape restores the value. `onOpen` adds a details button to each cell, which shows with the pointer or the focus; `addRow` shows under the table, and `disabled` locks all cells. Below 640 px one day shows, with a day switch: give short day `label`s.",
    "وقت كل صف في كل يوم من الأسبوع، يُكتب في الخلايا، مع مجموع لكل صف ولكل يوم وللأسبوع. تعطي `rows` والأيام السبعة `days` (`today` و`off`) و`cells` حسب معرّف الصف والتاريخ، بالدقائق؛ ويمكن أن يكون للخلية `mark` (علامة لكل نغمة شكلها، مع كلمتها) و`note` (علامة؛ وتظهر الكلمة والملاحظة في تلميح) و`readOnly` و`invalid`. تُستدعى `onChange(rowId, date, minutes)` عند خروج التركيز من الخلية (null: أُفرغت): حدّث `cells` في الاستدعاء نفسه، حتى لو كنت تحفظ في خادم، وإلا ظهرت القيمة القديمة حتى يصل الرد؛ وإذا رفض الخادم فأعد القيمة القديمة واذكر السبب، لأن النص المكتوب يزول. تقرأ الخلية الصيغ نفسها التي يقرؤها `DurationInput`، حتى 24:00؛ والنص الذي لا يُقرأ يبقى مع رسالة خطأ ولا يغيّر شيئًا. ينتقل Tab من حقل إلى حقل، ويفتح Alt+Enter التفاصيل (`onOpen`؛ ومن دونه العلامة والملاحظة). تنقل الأسهم بين الخلايا القابلة للتعديل (يتبع اليمين واليسار اتجاه الصفحة؛ وداخل النص يحركان المؤشر حتى نهايته)، وينزل زر الإدخال، ويعيد Escape القيمة. يضيف `onOpen` زر تفاصيل لكل خلية يظهر مع المؤشر أو التركيز؛ ويظهر `addRow` تحت الجدول، ويقفل `disabled` كل الخلايا. تحت 640 بكسل يظهر يوم واحد مع مبدّل للأيام: أعطِ `label` قصيرة لكل يوم.",
  ),
  p(
    "calendar-view",
    "CalendarView",
    "boards",
    "CalendarView",
    ["CalendarViewExample"],
    "A month of events in the Gregorian or Hijri calendar. Up to 3 events show per day, the rest in a list; below 768 px it shows only the days that have events.",
    "شهر من الأحداث بالتقويم الميلادي أو الهجري. تظهر حتى 3 أحداث في اليوم والباقي في قائمة؛ وتحت 768 بكسل تظهر الأيام التي فيها أحداث فقط.",
  ),
];
