# Changelog

All three packages (`@percentsa/tokens`, `@percentsa/ui`, `@percentsa/motion`) share one version. A tag `vX.Y.Z` publishes them (`.github/workflows/release.yml`).

## 0.38.0

### Upgrade

- The Table and Cards switch of `DataTable` shows two icons. The words are still the names of the two choices: a test that finds a choice by its name passes, but a test that looks for the words as visible text needs a change.
- `Tooltip` has a file of its own (`components/tooltip`), so a copy of Button brings no other parts. The imports from the packages do not change.

### New

- [SegmentedControl](https://design.percent.sa/en/components/segmented-control): an option can have `icon`. The segment then shows only the icon, and `label` is its accessible name and its tooltip.

### Better

- [DataTable](https://design.percent.sa/en/components/data-table): the switch between table and cards is two icons with tooltips, and takes less room beside the toolbar.

## 0.37.0

### Upgrade

- `PeriodKind` has two more values, `day` and `week`: a `Record<PeriodKind, …>` in an app needs the two new keys.
- A card label now reads with a colon (“State: Late”): a test that reads the exact text needs the colon.
- The region of the toasts is now named “Notifications” / «الإشعارات», without “(F8)”: a test that finds it by name needs the new name.

### New

- [Button](https://design.percent.sa/en/components/button): `wrap` for a long label, and `count` for a number on an icon button.
- [SegmentedControl](https://design.percent.sa/en/components/segmented-control): `activation="manual"`: the arrows move the focus, Space or Enter chooses.
- [Badge](https://design.percent.sa/en/components/badge) and [StatusBadge](https://design.percent.sa/en/components/status-badge): `wrap`.
- [OnceValueDialog](https://design.percent.sa/en/components/once-value-dialog): `actions` before “Done”.
- [Stat](https://design.percent.sa/en/components/stat): `size="lg"`.
- [List](https://design.percent.sa/en/components/list): `ListItem size="lg"`; `id`, `data-*` and the other attributes go to the `li`.
- [Accordion](https://design.percent.sa/en/components/accordion): `headingLevel`.
- [DataTable](https://design.percent.sa/en/components/data-table): `stickyFirstColumn`, `selectBlocked` (the reason that a row cannot be chosen) and `selectAll`.
- [TreeTable](https://design.percent.sa/en/components/tree-table): `density="compact"` and `hideCaption`.
- [Toaster](https://design.percent.sa/en/components/toast): `hotkey` (default F8, `null` for none).
- [FormSheet](https://design.percent.sa/en/components/form-sheet): `actions` between Cancel and Save.
- `useBottomBar`: the ref of your own bar at the bottom. Toasts stand above it, and a field that takes the focus scrolls clear of it.
- [Combobox](https://design.percent.sa/en/components/combobox): `keywords` of an option find it and do not show.
- [DatePicker](https://design.percent.sa/en/components/date-picker): `size="sm"`.
- [FilterBar](https://design.percent.sa/en/components/filter-bar): `search.width: "wide"`.
- [PeriodPicker](https://design.percent.sa/en/components/period-picker): the kinds `day` and `week`; `periodOf` and `periodOptions` take them, with `weekStart`.
- [DecimalInput](https://design.percent.sa/en/components/decimal-input): `start`, a sign or a unit before the number.
- [MoneyInput](https://design.percent.sa/en/components/money-input): `signed` takes an amount below zero.
- [FileDrop](https://design.percent.sa/en/components/file-drop): `capture` opens the camera of a phone.
- Strings `dropFile`, `day`, `weekPeriod`, and `fileLimit(maxMb, single?)`.

### Changed

A page sees these without a new prop.

- [MoneyInput](https://design.percent.sa/en/components/money-input): without the focus the field shows the thousands with commas (“1,250,000.50”), also in the cells of AllocationTable and LineItemsEditor. The value and the posted text do not change.
- [Combobox](https://design.percent.sa/en/components/combobox): after a typed text, Tab takes the marked row. With `onQueryChange` it takes only a row that contains the text in its label, description or keywords. The lists of Combobox, Autocomplete and TagInput are at least 18rem wide where there is room. A long value ends with “…”.
- Menus: a long line wraps, and a menu is at most 20rem wide and stays inside the screen.
- Bars at the bottom (FormBar, the footers of FormSheet and ActionDialog): a toast stands above them, and a field that takes the focus scrolls clear of them.
- [ActionDialog](https://design.percent.sa/en/components/action-dialog): `effects={[]}` without `effectsEmpty` shows no “What happens”.
- [Table](https://design.percent.sa/en/components/table): the box fades at the side that has more columns (also TreeTable and WeekGrid), and a line follows the last row of each group (a second `TableBody`).
- [DataTable](https://design.percent.sa/en/components/data-table) on cards: total and subtotal rows are cards with a name before each value, long values wrap, the caption has the full width, and a colon follows a card label.
- [TreeTable](https://design.percent.sa/en/components/tree-table): rows are 45 px in place of 57 px.
- [AllocationTable](https://design.percent.sa/en/components/allocation-table): under 30rem of its own width each row is a card.
- [Card](https://design.percent.sa/en/components/card) and [Alert](https://design.percent.sa/en/components/alert): the action goes under the text when there is no room.
- [RecordSummary](https://design.percent.sa/en/components/record-summary): one column under 18rem, smaller values in narrow cells and less padding under 24rem.
- [Steps](https://design.percent.sa/en/components/steps): under 36rem one row of numbers, with the words of the present step under it. It takes the full width of a flex row (give it a width or `flex-1`), and a `gap-*` in its `className` has no effect.
- ThemeSwitch, the kinds of PeriodPicker and [Pagination](https://design.percent.sa/en/components/pagination) go to more rows when there is no room.
- [Tag](https://design.percent.sa/en/components/tag): a long label wraps. [Badge](https://design.percent.sa/en/components/badge): a number with a plus (“99+”) reads left to right in Arabic.
- [Textarea](https://design.percent.sa/en/components/textarea): `rows` sets the lowest height: `rows={2}` or `{3}` is lower than before, and more than 4 rows is higher.
- [FileDrop](https://design.percent.sa/en/components/file-drop) without `multiple`: “Drop a file here or choose one” and “Up to 10 MB”.
- [DatePicker](https://design.percent.sa/en/components/date-picker): in a narrow field the short date (“28/09/2026”) shows; screen readers still get the long date. In a very narrow field the icon goes and the date breaks after a slash. A field with `w-auto` or in a table cell is at least 9.5rem of text wide.
- [DateRangePicker](https://design.percent.sa/en/components/date-range-picker): a range that does not fit goes to a second line and the field grows. `size="sm"` has the small text in the button colour.
- The clear button of a date field is not larger than 32 px with large text.
- [Sidebar](https://design.percent.sa/en/components/sidebar): the list fades at the side that has more, and scrolls to the present page.
- [Switch](https://design.percent.sa/en/components/switch) with a description: the switch stands beside the name.
- [PinPad](https://design.percent.sa/en/components/pin-pad): after a check the focus is on the key grid, not on the last key.
- [LineItemsEditor](https://design.percent.sa/en/components/line-items-editor): it measures before the first paint, so a narrow screen shows no flash of rows.
- [WeekGrid](https://design.percent.sa/en/components/week-grid): a read-only zero shows the dash of the totals.
- [PhoneText](https://design.percent.sa/en/components/phone-text) and `phoneLinks`: a number of another country with its code, and a landline of the Gulf, gets the call and WhatsApp links.
- Charts: more bottom labels show where their real widths allow it; with large text fewer show, and the side has more room.
- [ListItem](https://design.percent.sa/en/components/list) with a link: its description and trailing part describe the link.
- Touch screens: the back link of PageHeader, the remove button of Tag, Switch and “Clear filters” of FilterBar have a press area of 44 px.

### Fixed

- Large text and narrow screens: these no longer push the page wider or cut text: Card and Alert heads, RecordSummary amounts, ThemeSwitch, PeriodPicker, Pagination, [OnceValueDialog](https://design.percent.sa/en/components/once-value-dialog) values, [OtpInput](https://design.percent.sa/en/components/otp-input) boxes, Tag, [ValueRow](https://design.percent.sa/en/components/settings) words, AllocationTable amounts, DataTable card values, date fields and chart labels.
- [Sidebar](https://design.percent.sa/en/components/sidebar): the tails of Arabic letters in headings are no longer cut, and a long heading stays inside the list.
- [TimeInput](https://design.percent.sa/en/components/time-input): the number stays readable with touch sizes.
- [LineItemsEditor](https://design.percent.sa/en/components/line-items-editor): the focus stays in its field when rows turn into cards.
- Charts: the first and last bottom labels stay inside the drawing.

## 0.36.0

### New

- [WeekGrid](https://design.percent.sa/en/components/week-grid): time per row and day of a week, typed into the cells, with a total for each row, day and the week. Tab goes from field to field, Alt+Enter opens the details, arrows, Enter and Escape move and restore; below 640 px it shows one day. New strings `weekDays`, `week`, `dayOff`, `cellDetails`, `cellNote` and `invalidValue`.
- [DurationInput](https://design.percent.sa/en/components/duration-input): a time spent, as minutes. It reads `7:30`, `7.5`, `7,5`, `730`, `7` and Arabic digits, `parseDuration` reads the same outside the field, and `formatDuration` writes minutes as `7:30`. New string `durationError`.
- [Kanban](https://design.percent.sa/en/components/kanban): a column can have a `summary` line under its title. With `reorder={false}` cards move between the columns only, for a board whose order comes from the data.
- [Timeline](https://design.percent.sa/en/components/timeline): items with a `group` stand under a heading for each group.

### Fixed

- [Select](https://design.percent.sa/en/components/select): a long option no longer makes the control or its list wider than the screen. The chosen text is cut with an ellipsis; the list shows it in full, on more lines.
- [DatePicker](https://design.percent.sa/en/components/date-picker) and [DateRangePicker](https://design.percent.sa/en/components/date-range-picker): on a low screen the popup is not higher than the free space and scrolls. Before, its top, with the presets, could stand above the edge of the screen. The presets of a range use more lines on a narrow screen: the last one no longer stands outside it.
- [FileDrop](https://design.percent.sa/en/components/file-drop): a long file name no longer makes the field wider than its box, so the remove button stays in view.
- [MoneyInput](https://design.percent.sa/en/components/money-input), [NumberInput](https://design.percent.sa/en/components/number-input) and [DecimalInput](https://design.percent.sa/en/components/decimal-input): a typed "10,000.00" is ten thousand. Before, the comma became the decimal mark at once and the field kept 10.00, without a word. A comma with exactly three digits after it now groups thousands, also in `normalizeAmount`, `normalizeSignedAmount` and `parseAmount`; «10,5» and «10,50» stay 10.5 and 10.50, and "0,500" is 0.50. The Arabic comma «،» reads as the comma: «10،5» is 10.5 and no longer 105. With 3 or 4 decimals "1,250" stays 1.250, and a "." or a second comma after it makes the comma grouping. A paste with an ordinary space inside a number is refused ("100 200" is two cells of a sheet, not 100200); a no-break space still groups.

## 0.35.1

### Fixed

- [Button](https://design.percent.sa/en/components/button): a button keeps the focus when `blocked` changes.
- [PageHeader](https://design.percent.sa/en/components/page-header): on a phone, "More actions" does not show when `secondary` renders nothing.
- [NumberInput](https://design.percent.sa/en/components/number-input), [MoneyInput](https://design.percent.sa/en/components/money-input), [DecimalInput](https://design.percent.sa/en/components/decimal-input) and [QuantityInput](https://design.percent.sa/en/components/quantity-input): a pasted or dropped text that is not a number changes nothing. Before, "-3" could become 3 and "1e2" 12.

## 0.35.0

### Upgrade

- Update `@percentsa/tokens` together with `@percentsa/ui` for `data-density="till"`.
- `Input` and the fields built on it take no native `size` number any more. `Input`, `MoneyInput` and `NumberInput` take `size="md"` or `"lg"`. A wrapper that passes `ComponentProps<"input">` on to `Input` must use `ComponentProps<typeof Input>`.
- `RiyalSign` used as an icon takes the height of the digits. Give it a size, for example `className="size-4"`. A `[&_svg]:size-*` rule on a parent of a Button now also sets the icons in the button.

### New

- [Combobox](https://design.percent.sa/en/components/combobox): `onLoadMore`, `hasMore` and `loadingMore` load a long list in pages, on scroll and with ArrowDown. New string `loadingMore`.
- Density `data-density="till"` (and `AppShell density="till"`): the finger sizes of `touch` with every pointer, also in [ActionBar](https://design.percent.sa/en/components/action-bar).
- [Button](https://design.percent.sa/en/components/button): `size="xl"`, 64 px high in every density. A secondary button with `aria-pressed` shows as pressed; FilterBar toggles use it.
- [Input](https://design.percent.sa/en/components/input), [MoneyInput](https://design.percent.sa/en/components/money-input) and [NumberInput](https://design.percent.sa/en/components/number-input): `size="lg"`, 64 px high with large digits.
- `Kbd tone="quiet"`, `Display numeric` and `StatusDot still`.
- [PrintArea](https://design.percent.sa/en/components/print-area): `paper="receipt-80"` prints an 80 mm receipt on one page.

### Fixed

- Buttons, fields, menu rows and other parts set an icon size on the Riyal sign of `Money` too: the sign was too large. It now has the height of the digits.
- [NumberInput](https://design.percent.sa/en/components/number-input): the number is centred.
- Dialog and Sheet: the close button is 44 px in the densities `till` and `touch` (on a touch screen).
- [OtpInput](https://design.percent.sa/en/components/otp-input): the boxes shrink on a narrow screen (at least 36 px wide).

## 0.34.0

### Upgrade

- To set `control-fg`, update `@percentsa/tokens` together with `@percentsa/ui`.

### New

- [Toast](https://design.percent.sa/en/components/toast): `toast({ icon })` replaces the dot of the tone; `icon: null` shows none.
- Brand colour `control-fg` (dark, light; CSS `--p-control-fg`, utility `text-control-fg`): the text and icons of secondary and ghost buttons, menu and list rows and the controls drawn like them. Unset it is `fg-2`, as before.

### Fixed

- Phone menu (MobileMenu, SiteHeader): a menu, list, popover, calendar or tooltip opened from it showed behind it and could not be pressed. It now opens inside the menu. Escape closes it first, then the phone menu.
- High contrast mode (`forced-colors`): states that were only a background did not show. This covers Switch, the edge of primary and danger buttons, the chosen item of SegmentedControl, ToggleGroup, Toggle and ChipGroup, a pressed primary button, the mixed Checkbox, RadioGroup, ChoiceCardGroup, Tabs, RouteTabs, Progress, ProgressRing, Slider, the current step of Steps, the current page of Pagination, Sidebar and SideNav, the chosen day of a calendar (of a range: the two ends) and the highlighted row of menus and lists. The selected row of Tree and the days inside a range do not change. Outside this mode nothing changes.

## 0.33.0

### Upgrade

- Update `@percentsa/tokens` together with `@percentsa/ui`: the components read new utilities from its `theme.css`, and `brandCss()` takes the new names.
- A project that merges the result of `buttonClass()` with its own tailwind-merge must use `cn` from `@percentsa/ui`: a tailwind-merge without the new names reads `text-button-md` as a color and drops the text color of the button.

### New

- Four brand values: `vars["text-button"]` (one text size for every button size, also of Toggle, ToggleGroup and SegmentedControl), `vars["radius-dot"]` (the small status dots), `vars["duration-menu"]` and `vars["rise-menu"]` (the entry of the phone menu). A brand that sets none of them looks as before.
- [Alert](https://design.percent.sa/en/components/alert): `icon` replaces the icon of the tone; `icon={null}` shows none.
- [CopyButton](https://design.percent.sa/en/components/copy-button): `icons={{ copy, copied }}` replaces the two icons.

### Changed

- The mark of a single choice (RadioGroup, the tick circle of ChoiceCardGroup) is always a circle. This changes the look only for a brand that sets a small `radius-pill`: there the radio looked like a checkbox.

## 0.32.0

### Upgrade

- Update `@percentsa/tokens` together with `@percentsa/ui`: the components read new utilities from its `theme.css`.
- Arabic: a column with buttons, badges or icons that had `align="end"` takes `align="edge"`, or it moves to the right side of its cell. `edge` is new, on TableHead, TableCell and the columns of DataTable, TreeTable, AllocationTable and LineItemsEditor.
- FormBar in a Sheet: rows showed under the bar, and on a white `raised` sheet the bar was grey. Use `className="-mx-6 -bottom-6 -mb-6 mt-auto bg-raised px-6"`.

### New

- Five brand values set the shape of controls and badges, the weight of small labels and the fill of fields and raised panels: `vars["radius-control"]`, `vars["radius-badge"]`, `vars["weight-label"]`, and the colors `field` and `raised` (dark, light). A brand that sets none of them looks as before. `checkBrand()` checks `fg`, `fg-2` and `fg-3` on a set `field` or `raised`. With `raised` set, `brandCss()` also writes `--p-raised-hover`, the hover of a close button on a panel; CSS written by hand sets it too when `raised` equals `surface`.
- Combobox: `size="sm"` has the height of a Button and of a small DatePicker, for a filter row. The native `size` number of the input is no longer a prop: `size={20}` is a type error.

### Changed

- Badge `variant="solid"` is `primary` with `primary-fg` text (was `fg` with `bg` text). With Percent's colors it looks the same; with a brand color, a count beside a primary button has the same color.

### Fixed

- Arabic: the number columns of Table, DataTable, TreeTable, AllocationTable, LineItemsEditor, LineItemsTable and Invoice, and the amounts of TotalsList, Invoice and AllocationTable (its amount fields and totals), now end on the right, so the last digits stand under each other.
- Select: a long chosen text wrapped past the box. It now stays on one line and ends with dots.
- Checkbox, Switch, RadioGroup and ChoiceCardGroup: the description of a disabled choice keeps its full strength; only the box and the label fade.
- A disabled menu item (also in the phone menu of PageHeader), a disabled Combobox option, a disabled ListItem and a disabled Card keep their description at full strength.
- EmptyState: a brand's `mark` keeps its own size and color. It was drawn 24 px and muted.
- DropdownMenu, ContextMenu, FilterBar and ColumnsMenu: a long menu went off the screen. It now keeps to the screen and scrolls.

## 0.31.1

### Fixed

- AttentionList: a long `badge` (for example "Due 22 December") was cut and touched the title. The level column now grows to the widest badge. It is at least 6.5rem, as before. Keep a badge short (about 16 characters).
- Sheet, FormSheet and FieldsSheet: with `kind`, Chromium read the dialog name as `<kind> : <title>`. Now it is `<kind>: <title>`. The colon is at the end of the kind line and is not visible.
- LineItemsEditor: Chromium read a table cell name as `Quantity , Line 1`. Now it is `Quantity, Line 1`.

## 0.31.0

### Changed

- BarChart: `onSelectPoint(x, index, seriesKey)`, as in LineChart and AreaChart. A click on a bar gives its x label, its row and its series key; Enter or Space on the focused chart gives the chosen row and no series key.
- UsageMeter: parts of the same tone step down in strength (4 shades, in order; `data-shade` 1 to 4), so that they differ without a new color. `hideValue` keeps the value text for screen readers only; the "Above limit" warning stays visible. The default value text is "42%" (was "42 %").
- DataTable: `rowTone(row)` returns `"marked"` for a row that needs attention: a 2 px bar at the start edge (right in Arabic), on the row and on its phone card. A column with `cardSlot` and `cardLabel` shows the column header before the value on the cards.
- Card: `tone="marked"` gives the same 2 px start bar.
- Sheet, FormSheet and FieldsSheet: `kind` is a short line above the title (for example the record type and date). The dialog name is `<kind>: <title>`.
- RouteTabs: `count` is a number or a text (for example "1 due"). It shows as given. Both forms now also show in "More".
- AttentionList: an item can have `badge`, a text in place of the level word (the tone stays by level, so the text must say how urgent the item is), and `hideAge` for an item that is not open yet.
- LineItemsEditor: `removeLabel(n)` gives the accessible name of the remove button of line n. Default: "Remove line n".
- TagInput: `onDraftChange(text)` gives the typed text that is not yet a value, so that an app does not lose it on save.
- PhoneInput: `savedCountry`, used with `savedValue`. No issue shows while the text and the country both equal the stored ones; a country change on a stored number is checked again. Without it, only the text counts, as before.
- ActionDialog: a press on the action while a required `reason` is empty shows "This field is required." under the field and moves the focus to it.
- FieldsSheet: `error` shows the app's message for a failed Save in the sheet, after the fields. With `requireChange`, a Save with nothing changed says "No change yet." (new string `noChangeYet`).

### Fixed

- RecordSummary: values went over the edge of narrow cells. The cells now follow the width of the cell area (a container query; with `media`, without the media) and are never narrower than 12rem on a strip of 36rem or more. The value is text-base in a cell narrower than 13rem and text-lg from 13rem, and text in the value and the hint breaks anywhere.
- DataTable: on the phone cards, a long value made the card wider than the screen. The card slots now have `min-w-0`.
- ExpandableText: a long word without spaces (a code or a link) went past the edge. It now breaks anywhere.
- Tag: the focus ring of the remove button touched the text. The button now has a small gap.

## 0.30.0

### New

- [QuantityInput](https://design.percent.sa/en/components/quantity-input) (new): a decimal quantity and its unit in one box, as text (the text form of UnitInput). A unit with `wholeOnly` takes whole numbers, any other unit 3 decimals. A unit change keeps the typed value; a value with more significant decimals than the unit allows (trailing zeros do not count), or outside `min` and `max`, is marked invalid. One unit shows as text with no choice. The unit choice is named by the new string `unit`.
- [AllocationTable](https://design.percent.sa/en/components/allocation-table) (new): open documents with an amount box for each row, the applied sum and the rest under the table, and a fill button when `onFill` is given. The app computes the amounts and gives them as text; a box above its open amount and a rest below zero are marked. Its words come from the new strings `allocation`, and each can be given as a prop.

## 0.29.0

### New

- [DecimalInput](https://design.percent.sa/en/components/decimal-input) (new): a decimal number as text, for prices and quantities. `scale` sets the decimals (0 to 4); `min` and `max` are texts and are compared without floating-point numbers. Arabic and Persian digits and the Arabic decimal mark become Western digits and a point; a comma is a decimal mark when the text has no point («10,5» is 10.5), as in MoneyInput. The value is never a `number`.
- [ScanInput](https://design.percent.sa/en/components/scan-input) (new): a field for a barcode scanner. Enter, or a fast series of keys that stops, ends a scan: `onScan` gets the code, the field clears and keeps the focus. Enter never submits the form around it.
- [TreeTable](https://design.percent.sa/en/components/tree-table) (new): a table whose rows form a tree (`id`, `parentId`), with controlled `expanded`, an indented first column with the open and close button, row menus and an empty state.

### Changed

- Combobox: an option can have `description`, a muted second line under its label. The local filter also searches it; the input, `valueLabel` and `onCreate` still use the label.

### Fixed

- SettingsSection: a wide child, for example a `DataTable`, made the section and the page wider than a small screen. The section now has one column of `minmax(0, 1fr)` and its body `min-w-0`, so the child scrolls inside its own box.

## 0.28.0

### Changed

- NationalAddress: `required` now marks only the building number, street, district, city and postal code. The additional number is optional, like the short address: both show "Optional" and never get the `required` attribute. A form that needs the additional number checks it itself.
- FileDrop and ImageField: a size limit under 1 MB shows in KB ("Up to 500 KB each", "This file is larger than 500 KB."), in English and Arabic. 1 KB is 1,000 bytes, as `maxSizeMb` (1,000,000 bytes a MB) and the file sizes in the list. A limit of 1 MB or more shows in MB as before. The strings `fileLimit` and `errors.fileTooLarge` keep their form, so an app that gives its own strings keeps them.

### Fixed

- DigitsInput (and NationalIdInput, CrInput, VatInput), MoneyInput, IbanInput and PhoneInput: an `autoComplete` that the caller gives is now used. Before, the part always set its own value (`off`, or `tel` in PhoneInput). Without the prop the default stays.

## 0.27.1

### Fixed

- Autocomplete, TagInput and Combobox: after the focus passed through the list of the field, Tab or Shift+Tab could leave an open sheet or dialog and go to the page behind it (Shift+Tab from a first field with the list open; quick Tab presses right after the list closed). The list no longer has a focus trap of its own, so the trap of the sheet or dialog stays on. Escape, a press outside and the wheel scroll of the list work as before. FieldsSheet suggestion fields get the fix through Autocomplete.
- Tag: the focus ring of the remove button no longer covers the end of a short label.

### Changed

- `radix-ui` is now an exact dependency (`1.8.1`, was `^1.8.1`): the list of a text field uses parts of `radix-ui/internal`, and a test fails before a release when a Radix update changes them. An app with its own `radix-ui` at another version gets a second copy for its own parts; the design-system parts use one copy. Copy-in registry items now name the exact version of each dependency that the package pins.

## 0.27.0

### New

- [TagInput](https://design.percent.sa/en/components/tag-input) (new): a short list of free-text values with suggestions (names of people, labels). Enter, a chosen suggestion or leaving the field adds the text; a value already in the list (case, accents and Arabic letter forms do not count) is not added again or suggested. Each value shows as a `Tag` with a remove button. `max` makes the input read-only at the limit, `required` needs at least one value, `name` posts one hidden input per value, and a screen reader hears "Added …" and "Removed …".

### Changed

- DatePicker: `onClear` shows a clear button at the end of the field when a date is set, as in `DateRangePicker`. With a field label, the button name has the label too ("Clear date Start date"). With `onClear`, `className` goes on the wrapper of the field and the button, so layout classes such as `flex-1` work.
- DateRangePicker: inside a field with a label, the clear button name has the label too ("Clear dates Period"), so two date fields on one form give two different names.
- Select: `emptyLabel` adds a first item for "no value": the value `""` shows it, and choosing it gives `""`.
- PhoneInput: `savedValue` is the stored number. While the text is the same as it, no issue shows, so an old number from outside the six countries stays quiet until the person edits it.
- FieldsSheet: a field takes `maxLength`.
- Timeline: an item takes `actions`: a "More actions" menu at the end of its title row.
- TimeText: `otherYearForm="words"` (on TimeText, formatDateTime or PercentProvider) shows a date of another year as "28 February 2027", not "28/02/2027", so a column of dates has one form. The default stays `"numeric"`.
- New strings: `clearDate`, `tagAdded(value)` and `tagRemoved(value)`, in English and Arabic. An app that gives its own strings to `PercentProvider` can add them.

## 0.26.4

### Fixed

- [FieldsSheet](https://design.percent.sa/en/components/fields-sheet): a field with `suggestions` now opens its list when it gets the focus (`openOnFocus`), also when the sheet opens with the cursor in it. Before, the list opened only after the person typed or pressed Down, unlike an `Autocomplete` with `openOnFocus`.

## 0.26.3

### Fixed

- [Autocomplete](https://design.percent.sa/en/components/autocomplete): with `openOnFocus`, the list now also opens when a dialog puts the focus in the field as it opens, and on a press in the field that already has the focus. Before, the person saw no suggestions there until they typed or pressed Down. A later focus by code (a return to the browser tab, a form that moves the focus to a field with an error) still does not open the list.

## 0.26.2

### Fixed

- [ActionDialog](https://design.percent.sa/en/components/action-dialog): ad blockers hid the typed-name field (`confirmName`). The field had the attribute `data-ad-name`, and the common block lists (EasyList, AdGuard Base) hide every element with that attribute on every site. With a blocker, a person could not type the name, so the action stayed refused. The internal attributes of the dialog now start with `data-dialog-`, and a test keeps every `data-ad` attribute out of the dialog.
- ActionDialog: the typed-name field is back in the body, above the buttons, as in 0.26.0. The 0.26.1 change did not fix the cause (above).

## 0.26.1

### Fixed

- [ActionDialog](https://design.percent.sa/en/components/action-dialog): the typed-name field (`confirmName`) is now in the bottom area with the buttons. Before, on a phone, a long dialog showed the line "Type <name> to confirm." just above the buttons and kept the field under them until the person scrolled to the very end, so the field looked missing.

## 0.26.0

### Changed

- [SegmentedControl](https://design.percent.sa/en/components/segmented-control): `wrap` lets the options go to more rows when the row is too narrow, for a filter with many options on a phone. The fill moves to the chosen option on any row.
- [RecordSummary](https://design.percent.sa/en/components/record-summary): an item with `wrap` shows its whole value, not cut at 2 lines, for a state sentence that a person must read on a phone.
- [DataTable](https://design.percent.sa/en/components/data-table): `cardTitle` gives each card its own title, for example the order and the customer when the customer column is hidden on cards. The table view keeps the title cell.
- [ActionDialog](https://design.percent.sa/en/components/action-dialog): `returnFocusTo` names the element that gets the focus when the dialog closes, for example a section heading after a link in the dialog moved the person there. Without it, the focus goes back to the element that had the focus when the dialog opened. `Dialog`, `AlertDialog` and `Sheet` take the same prop when they have no `trigger`. `FormSheet` and `FieldsSheet` take it too.
- [TimeText](https://design.percent.sa/en/components/time-text): `inSentence` writes "today", "yesterday" and "tomorrow" in lower case, for a time inside a sentence ("until tomorrow 3:45 PM"). `formatDateTime` takes the same option. Arabic does not change.
- Parts without the new props render as before.

### Fixed

- [DataTable](https://design.percent.sa/en/components/data-table): with `rowLabel`, the row checkbox and the row menu take their names from that text only. Before, the name joined that text and the title cell text. Without `rowHref`, `rowLabel` did not name them before. The hidden text is in the title cell, so the cell's text content now holds it too.
- [PageHeader](https://design.percent.sa/en/components/page-header): below 768 px, a dialog that opens from a "More actions" item gives the focus back to "More actions". Before, the focus went to the page.
- [StatusDot](https://design.percent.sa/en/components/status-dot): the text after the dot is now inside one `<span>`, so text with a link or a time inside stays one text, with no wide gap. A style that selects the direct children of StatusDot now finds the dot and this span.

## 0.25.0

### Changed

- [TimeText](https://design.percent.sa/en/components/time-text): `kind="time"` shows the clock only ("14:02" or "2:02 PM"), for lists grouped by day; the full date and time show on hover, focus or tap. With `ago`, `kind="time"` has no effect.
- [OnceValueDialog](https://design.percent.sa/en/components/once-value-dialog): `returnFocusTo` names the element that gets the focus when the dialog closes, for a dialog that opens after another dialog closed. Without it, the focus goes back to the element that had the focus when the dialog opened.
- [ActionDialog](https://design.percent.sa/en/components/action-dialog): `reason.maxLength` sets the longest reason, in characters.
- [FieldsSheet](https://design.percent.sa/en/components/fields-sheet): a field takes `inputMode`, the keyboard that a phone shows (for example `numeric`).
- [SecretRow](https://design.percent.sa/en/components/secret-row): `action` adds a second action to the row, after the Set or Change button and before the "⋯" menu, only when the row can be edited.
- [DataTable](https://design.percent.sa/en/components/data-table): the title column takes `cardDescription`; with `"block"`, a card shows the title column's `description` as a full-width block after the meta line (default `"title"`: under the title, as before).
- [AttentionList](https://design.percent.sa/en/components/attention-list): the item `href` is optional; an item without it has a plain-text title and no row link. The action and the menu stay.
- Parts without the new props render as before.

### Fixed

- [SecretRow](https://design.percent.sa/en/components/secret-row): the sheet button says "Set" or "Change", the same word as the row button, not "Save".

## 0.24.0

### Changed

- [ActionDialog](https://design.percent.sa/en/components/action-dialog): `cancelLabel` names the cancel button ("Keep running"). Without it, the built-in word "Cancel".
- [DataTable](https://design.percent.sa/en/components/data-table): `titleColumn` sets the column that holds the row link and is the card title (default: the first column); the row checkbox and the row menu take their names from it. With `rowLabel`, the row link is an empty link named by that text, and the title cell keeps its own content and links (a title that is a sentence with links).
- [SecretRow](https://design.percent.sa/en/components/secret-row): the sheet title is "Set <label>" or "Change <label>"; new `sheetDescription` (under the title), `hint` (under the field), `file` (a button that reads a chosen text file of up to 1 MB into the field; another type or a larger file is refused) and `removeLabel` (the menu item and the confirm action). New built-in string for a file that cannot be read, in English and Arabic.
- [UsageMeter](https://design.percent.sa/en/components/usage-meter): `hideLabel` keeps the label for screen readers only, for a meter that is the value of a fact with its own visible label.
- [ExpandableText](https://design.percent.sa/en/components/expandable-text): `open` and `onOpenChange` make it controlled, so another control can open it.
- Parts without the new props render as before.

### Fixed

- A dialog, sheet or command palette that opens from a [DropdownMenu](https://design.percent.sa/en/components/dropdown-menu) item gives the focus back to the menu trigger; from a [ContextMenu](https://design.percent.sa/en/components/context-menu) item, to the element that had the focus when the menu opened. Before, the focus went to the page.
- [AttentionList](https://design.percent.sa/en/components/attention-list): below 768 px the action of a row and its button are full width.
- A [TimeText](https://design.percent.sa/en/components/time-text) in a linked row or card ([Card](https://design.percent.sa/en/components/card), [DataTable](https://design.percent.sa/en/components/data-table), [List](https://design.percent.sa/en/components/list)) is above the row link: a hover or a tap shows the exact time and does not open the row.
- The badge dot of an icon rail item ([Sidebar](https://design.percent.sa/en/components/sidebar) rail, [SideNav](https://design.percent.sa/en/components/side-nav) `iconOnly`) is 8 px with a 2 px ring, so it is easy to see. The ring takes `--p-dot-ring` (the page colour by default; the Sidebar sets its own background and the current and hover backgrounds of an item).

## 0.23.0

### New

- [UsageMeter](https://design.percent.sa/en/components/usage-meter): how much of a limit is in use, with a limit line, stacked parts (used and held) and an old-data state. Above the limit the value shows in the warning colour with the words "Above limit".
- [ChangeList](https://design.percent.sa/en/components/change-list): values before and after a change, with groups, hidden secret values ("Changed (value hidden)") and a one-line form for a save bar.
- [OnceValueDialog](https://design.percent.sa/en/components/once-value-dialog): shows a new value one time, for example a token, with Copy. It closes only with Done. [SecretRow](https://design.percent.sa/en/components/secret-row): a secret setting that shows only if it is set and when it changed, with a sheet for a new value and an optional Remove.
- New built-in strings, in English and Arabic.

### Changed

- [Timeline](https://design.percent.sa/en/components/timeline): new step states `running`, `failed`, `warning`, `skipped` and `waiting`, each with a word, not only a colour; `duration`; `detail` that opens with a button (open at the start for a failed step); `time` is optional; `onSelect` makes each step title a button.
- [ActionDialog](https://design.percent.sa/en/components/action-dialog): `stays` lists what does not change ("What stays"); `confirmLabel` replaces the typed-name line. [Dialog](https://design.percent.sa/en/components/dialog): `fullScreenOnPhone` fills the screen below 768 px, as ActionDialog does. [Popover](https://design.percent.sa/en/components/popover): `label` names the popover for screen readers.
- [FormSheet](https://design.percent.sa/en/components/form-sheet): `side="auto"` opens at the end from 768 px and at the bottom below. [FieldsSheet](https://design.percent.sa/en/components/fields-sheet) uses it, and a function child gets the draft values.
- [FilterBar](https://design.percent.sa/en/components/filter-bar): a filter with `kind: "toggle"` is one chip that is pressed or not ("Clear filters" turns it off); `search` gets `onSubmit` (Enter), `suggestions` and `maxLength`. [Autocomplete](https://design.percent.sa/en/components/autocomplete): `start` puts an icon before the text; the list has the width of the whole field.
- [CopyButton](https://design.percent.sa/en/components/copy-button): `label` names the button ("Copy host"); [ConnectionCard](https://design.percent.sa/en/components/connection-card) rows take `copyLabel`. [MaskedValue](https://design.percent.sa/en/components/masked-value): `open` and `onOpenChange` control the confirm dialog (with `confirm`), so a row menu can open it; `confirm.action` sets the confirm button text.
- `hourCycle="h23"` gives 24-hour times (15:05) in `formatDateTime`, `formatTimeOfDay`, [TimeText](https://design.percent.sa/en/components/time-text), [TimeInput](https://design.percent.sa/en/components/time-input) (hours 00–23, no AM/PM; the value does not change) and `PercentProvider`. `agoForm="short"` gives "5 min ago" in `formatRelative`, TimeText and `PercentProvider`. A prop wins over the provider.
- [Alert](https://design.percent.sa/en/components/alert): `collapsible` shows only the icon, the title and a Show button below 768 px; the text and the action open on press, at full width below the title row. It uses CSS only, so the server page is the same.
- [LogViewer](https://design.percent.sa/en/components/log-viewer): keyboard use. The line list is one tab stop; the arrow keys, Home and End move the current line; Shift+F10 or the menu key opens the line menu; Ctrl+C or Cmd+C copies the current line. [CodeEditor](https://design.percent.sa/en/components/code-editor): `errorList={false}` keeps the line marks and draws no list under the editor.
- [LineChart](https://design.percent.sa/en/components/line-chart) and [AreaChart](https://design.percent.sa/en/components/area-chart): on touch, the first tap on a point shows its value and a second tap on the same point calls `onSelectPoint`. The limit label has a halo in `--p-chart-surface` (the page colour by default; [Card](https://design.percent.sa/en/components/card) sets its surface).
- [RouteTabs](https://design.percent.sa/en/components/route-tabs): `className` is now on a new wrapper element. The tabs take the full width of their parent. In a flex row, give the other items `shrink-0`.
- `useMediaQuery` returns false when `matchMedia` is missing (test set-ups without it).
- Parts without the new props render as before.

### Fixed

- [Sidebar](https://design.percent.sa/en/components/sidebar): folding section titles are in capitals, as the plain titles are.
- [Tabs](https://design.percent.sa/en/components/tabs) and [RouteTabs](https://design.percent.sa/en/components/route-tabs): the focus ring is drawn inside the tab, so the scroll row never cuts it; each tab has 4 px inline padding and the gap between tabs is 8 px less, so the text spacing does not change. On phones RouteTabs measures the row: the tabs that fit stay in list order, the current one is always there, and the rest go into More.
- [RouteTabs](https://design.percent.sa/en/components/route-tabs): after a resize to a wide screen, the current tab scrolls into view.
- [Tooltip](https://design.percent.sa/en/components/tooltip): a tooltip that opens on keyboard focus stays open while the focus scrolls the page (also a smooth scroll, up to 1.5 s); a click, a press on the trigger, Escape or a blur closes it.
- [LogViewer](https://design.percent.sa/en/components/log-viewer): the line list shows a focus ring when it gets the focus before a line is current.
- [ChangeList](https://design.percent.sa/en/components/change-list), [UsageMeter](https://design.percent.sa/en/components/usage-meter) and the chart limit label: values with a unit keep their order in Arabic; the chart limit label always grows into the plot.
- [DataTable](https://design.percent.sa/en/components/data-table): with `viewKey` and no `toolbar`, phones show no empty toolbar row.
- [Button](https://design.percent.sa/en/components/button): a `blocked` button keeps the caller's `aria-describedby` and adds its reason.

## 0.22.0

### New

- [AttentionList](https://design.percent.sa/en/components/attention-list): the items that need a person, with level, title link, area, age and one action. `compact` is the form for a popover; it also shows the level as a word, not only as a colour.
- [RouteTabs](https://design.percent.sa/en/components/route-tabs): tabs that are links, with `count`. Phones show three tabs and More.
- [ActionDialog](https://design.percent.sa/en/components/action-dialog): asks before an action with an effect. It shows the record, "What happens", an optional reason and an optional typed name. It is full screen on phones.
- [MaskedValue](https://design.percent.sa/en/components/masked-value): a secret shown as dots, with Reveal, Copy and Hide. [ConnectionCard](https://design.percent.sa/en/components/connection-card): how to reach a service, in rows ready to copy.
- [LogViewer](https://design.percent.sa/en/components/log-viewer): log lines with time, source and text. It follows new lines only when the reader is at the end. Search with next and previous, `jumpTo`, and copy a line from the context menu.
- [ExpandableText](https://design.percent.sa/en/components/expandable-text): a long text cut at `lines` lines. A click, tap, Enter or Space opens it with its `details`. A text that fits stays plain text.
- [ValueRow](https://design.percent.sa/en/components/value-row): a setting shown as text, with copy and an action. [FieldsSheet](https://design.percent.sa/en/components/fields-sheet): an edit sheet for one to three text fields.
- New built-in strings, in English and Arabic.

### Changed

- [DataTable](https://design.percent.sa/en/components/data-table): `viewKey` adds a Table and Cards switch at the end of the `toolbar` row, kept for each list; `defaultView` sets the first view. The cards view puts as many cards in a row as fit, each at least 18rem wide; group headers and totals take the full row. Phones show one card in a row, as before (new variant `p-cards` in `styles.css`). In the cards view on a desktop, the header controls (select all, sort) leave the Tab order; screen readers keep them.
- [SegmentedControl](https://design.percent.sa/en/components/segmented-control): the arrow keys select the option they move to, as in a radio group (left and right mirror in Arabic). Keys with Alt, Ctrl, Meta or Shift do not select.
- [Sidebar](https://design.percent.sa/en/components/sidebar): sections can fold (`collapsible`, `defaultOpen`, `badge`, `id`). Items can show a `status` dot with `statusLabel`.
- [CommandPalette](https://design.percent.sa/en/components/command-palette): `onSearchChange` and `loading` for server results; `anchor` opens it next to an element; `description` can be a node, which is not searched. When it closes, the focus goes back to the element that opened it only if the focus is lost; a command that moves the focus keeps it there.
- [PageHeader](https://design.percent.sa/en/components/page-header): `back` also takes a list of links ("Client / Project").
- [RecordSummary](https://design.percent.sa/en/components/record-summary): an item can have `status` (dot and word), and `value` is optional (new type `StatusDotStatus`). [SettingsSection](https://design.percent.sa/en/components/settings): `action` at the end of the heading. [Button](https://design.percent.sa/en/components/button): `blocked` refuses the press and shows the reason.
- [LineChart](https://design.percent.sa/en/components/line-chart) and [AreaChart](https://design.percent.sa/en/components/area-chart): `limit` draws a dashed line with its label, and values at 90 % of it or more show in the warning colour. `onSelectPoint(x, index)` runs on a click or Enter.
- Parts without the new props render as before.
- `registry.json`: short names (`shadcn add @percentsa/<name>`) are only for the public exports of each package entry. The short names of 14 internal parts go away: `above_stretched_link`, `axes`, `backdrop`, `close`, `consent_cookie`, `flag_sa`, `key-grid`, `marker`, `panel`, `print_paper`, `sidebar-in-sheet`, `stretched_link`, `swatch`, `theme_key`. Add their files by the file name.

### Fixed

- [DataTable](https://design.percent.sa/en/components/data-table): the root can shrink in a grid (`min-w-0`).
- [Tabs](https://design.percent.sa/en/components/tabs): the tabs and their panels can shrink in a grid (`min-w-0`).
- [LineChart](https://design.percent.sa/en/components/line-chart), [AreaChart](https://design.percent.sa/en/components/area-chart) and [BarChart](https://design.percent.sa/en/components/bar-chart): an axis label that mixes Arabic with numbers or Latin text keeps its word order.
- [Dialog](https://design.percent.sa/en/components/dialog) and [Sheet](https://design.percent.sa/en/components/sheet): when one opens without `trigger` (from a menu item, or from a button with `open` state), the focus goes back to the element that opened it after it closes, as in AlertDialog. Before, the focus went to the page.
- [DataTable](https://design.percent.sa/en/components/data-table): below 768 px a table with `cards` takes the controls of its hidden header row (select all, sort) out of the Tab order, as the cards view does at every width. Screen readers keep them.

## 0.21.0

- [CodeEditor](https://design.percent.sa/en/components/code-editor) and [CodeDiff](https://design.percent.sa/en/components/code-diff): an editor for code and settings files, with line numbers, search and errors on their lines, and two versions of a text side by side. They have their own entry, `@percentsa/ui/code-editor`, because CodeMirror is large: the root entry does not load it. Strings for the search and the diff, in English and Arabic.
- [UnitInput](https://design.percent.sa/en/components/unit-input): a number with its unit (a time, a size) in one box. `onValueChange` gets the number and the unit.
- [CommandPalette](https://design.percent.sa/en/components/command-palette): a command can have `description` (one line under the label, searched too), `badge` (short text at the end of the row) and `disabled` (the reason it cannot run now; the row stays in the list and cannot be chosen). Commands without these fields work as before.

## 0.20.0

- [Autocomplete](https://design.percent.sa/en/components/autocomplete): a text input with suggestions. The typed text is always the value; rows can show a detail; `token` suggests for one part of the text.
- Strings: `noSuggestions`, `suggestionsUnavailable`, `suggestionCount` (English and Arabic).

## 0.19.1

- Charts (LineChart, AreaChart, BarChart, DonutChart): the hidden data table for screen readers no longer makes the page longer. The `sr-only` class was on the `<table>`, and a table ignores `height: 1px` and `overflow: hidden`: a chart with many points (for example 24 hours of metrics) kept its full table height, invisible, and the page scrolled far below its content. The class is now on a wrapper `<div>` around the table. Screen readers read the same table as before; nothing changes on screen.

## 0.19.0

- [Sidebar](https://design.percent.sa/en/components/sidebar): `href` is optional. An item without `href` is a plain row, for a status such as "Loading clients…": it is not a link and not focusable, it is never current (`current` is ignored), it has no hover style, and `children` are ignored (no chevron). It has the same height, padding, icon and label layout as a link row, in a quieter text colour, so the list does not move when links replace it. In the icon rail it shows the icon, with the label for screen readers only. A child without `href` is a plain row too. The app gives the live role to the label (`<span role="status">`) when the text changes. Before, every item had to be a link, so a loading row was a tab stop that the router marked as the current page. Link rows render as before.

## 0.18.0

- [Sidebar](https://design.percent.sa/en/components/sidebar): an item can have `children`, a list of links that fold under it. The item stays a link to its own `href`; a chevron button beside it (`aria-expanded`, `aria-controls`) folds and unfolds the children. One level only: the children of a child are not shown. A group starts open when it or one of its children is `current`, and it opens when the current page moves into it; the new item option `defaultOpen` opens it at first. The icon rail shows no children, and the parent's icon stays a link. The button's name comes from the new provider strings `showSubItems` and `hideSubItems`, which are functions of the group label ("Show Al Noor links"); an app that overrides them must pass functions. `defaultOpen={false}` keeps a group folded even when the current page is inside it; a folded group (or the rail) whose child is current shows the selected look on the parent, without `aria-current`. Item `href`s must be unique within a sidebar. The chevron follows the page direction. A sidebar without `children` renders as before.

## 0.17.1

- `scrollbar-none` now also hides the WebKit scrollbar. Tailwind's own `scrollbar-none` sets only `scrollbar-width: none`; `@percentsa/ui/styles.css` adds `::-webkit-scrollbar { display: none }` to it, for every app that imports the file. Wheel, touch, trackpad and keyboard scrolling still work, and a focused item still scrolls into view.
- [SideNav](https://design.percent.sa/en/components/side-nav): with `sticky`, the column that scrolls on its own now hides its scrollbar (it uses `scrollbar-none`). There is no new prop; the column scrolls as before. An app that wants the visible scrollbar can put `scrollbar-auto` in `className`: `cn` removes `scrollbar-none`.

## 0.17.0

- [Sidebar](https://design.percent.sa/en/components/sidebar): the collapse button shows its words beside the icon while the sidebar is expanded. In the rail it is the icon alone, with the words as tooltip and accessible name. The words are the provider strings `collapseSidebar` and `expandSidebar`, so an app can override them. New prop `toggleLabel` (default `true`); `false` keeps the icon only, as before. The button keeps its place, its keyboard behaviour and `aria-expanded`.
- [SideNav](https://design.percent.sa/en/components/side-nav): new prop `iconOnly` for `variant="column"`. Each item is its icon in a touch-sized box (44 px), with the label as tooltip and accessible name. Group headings stay for screen readers only. The current item keeps `aria-current="page"` and its selected look. A badge shows as a small dot, and its value stays for screen readers. An item without an icon shows the first letter of its label. `iconOnly` has no effect on `variant="list"`. The part has no breakpoints: the docs show an icon column from 768 px and the full column from 1280 px with two renders and responsive classes. Nothing changes for existing projects.

## 0.16.4

- [SegmentedControl](https://design.percent.sa/en/components/segmented-control) and [ToggleGroup](https://design.percent.sa/en/components/segmented-control): a choice whose label wraps to two lines keeps space above and below the text and shows as a rounded box. Before, the text touched the edges. A choice of one line looks the same as before.

## 0.16.3

- [ToggleGroup](https://design.percent.sa/en/components/segmented-control): the choices wrap to more rows when they do not fit, and the group stays a rounded box. Before, a group that wrapped showed as an ellipse. A group of one row looks the same as before.

## 0.16.2

- [FormSheet](https://design.percent.sa/en/components/form-sheet): the footer now reaches the bottom edge of the sheet. Before, it stopped 24 px above the edge, and a long form showed its fields in that gap.
- [TimeInput](https://design.percent.sa/en/components/time-input): the step buttons of each box follow the page direction, as in every NumberInput (in Arabic, minus on the right). The boxes stay in clock order, hour first.

## 0.16.1

- [ImageField](https://design.percent.sa/en/components/image-field): new `fit` (`"contain"` shows the whole image, for a logo; the default `"cover"` is unchanged) and `previewTheme` (`"dark"` shows the preview on a dark surface in both page themes, for a white logo).

## 0.16.0

- [SideNav](https://design.percent.sa/en/components/side-nav): new. In-page navigation for an area with many sections, such as an app's settings. Groups of router links with a small heading each; the current page has `aria-current="page"` and the same selected look as the Sidebar item. `variant="column"` (default) is a compact column that fills its box, so the app sets the width; `sticky` keeps it in view under the AppShell header (`--p-sticky-top`) and it scrolls on its own when taller than the screen. `variant="list"` is the same groups as a full-width list with each `description` under its label and a chevron at the end (mirrored in RTL): the area's home on a phone. Labels wrap; icons are hidden from screen readers. All new; nothing changes for existing projects.

## 0.15.1

- [Field](https://design.percent.sa/en/components/field) and [PhoneInput](https://design.percent.sa/en/components/phone-input): in a grid row next to a taller field (one with a hint, an error or a button under it), the label and the control stay at the top of the cell. Before, the field stretched to the row height and its label and control moved apart, so the controls of one row were not aligned.

## 0.15.0

Parts for settings pages. All new props are optional; nothing changes for existing projects.

- [SettingsSection](https://design.percent.sa/en/components/settings): new `status`, a short state at the start of the footer ("Unsaved changes", "Changes saved."), read politely. It shows with `footer`; pass `null` while there is nothing to say so the first change is announced. Below 640 px it wraps above the buttons. Without `status` the footer is as before.
- [SettingsRow](https://design.percent.sa/en/components/settings): new `error`, `required` and `optional`. The error shows under the control; with `controlId` the control gets `aria-invalid` and the error in `aria-describedby`, and a row without `controlId` names the error in its group description. `required` and `optional` mark the label as in Field. Before, the row set `invalid` to false and had no place for an error.
- [FormSettingsRow](https://design.percent.sa/en/components/form-settings-row): new, in `@percentsa/ui/react-hook-form`. A react-hook-form field in a SettingsRow, as FormField is for Field: the field's error message goes under the control and the ids come from the row. `group` is for a Switch or Checkbox: the row is a group and the error goes in its description.
- [ListItem](https://design.percent.sa/en/components/list): new `move` (`index`, `count`, `onMove(from, to)`, `label`, `disabled`): move up and move down buttons before `trailing`, for an ordered list. The first row's up button and the last row's down button are disabled. After the move the focus stays on the same button (on the other one when the row reaches an end) and the new place is announced in the page language. New strings `moveItemUp`, `moveItemDown` and `moved` in both languages.

## 0.14.4

- [MoneyInput](https://design.percent.sa/en/components/money-input) and [NumberInput](https://design.percent.sa/en/components/number-input): a comma in a number without a "." is now the decimal mark («10,5» is 10.5). Before, the comma was dropped and «10,5» read as 105. Next to a "." a comma still groups thousands and is dropped («1,250.50» is 1250.50). `normalizeAmount` follows the same rule. A visible change in what a typed comma means.
- [Keypad](https://design.percent.sa/en/components/keypad): a value the keypad did not write (a prefilled total) is replaced by the first key, as on a calculator; backspace clears it. Before, a digit was added to the end of the prefilled value or did nothing.
- [LineItemsEditor](https://design.percent.sa/en/components/line-items-editor): when the editor moves the focus (Enter, a new line, a removed line), it goes to the text input of the cell, not to the "−" button of a `NumberInput`, and selects the text, so a typed value replaces the old one. With `disabled`, the add button shows disabled instead of hidden. The table is no longer an extra tab stop (the rows turn into cards before they would scroll).
- [Table](https://design.percent.sa/en/components/table): new `scrolls={false}` for a table that never scrolls sideways; its region is then no tab stop.
- [Card](https://design.percent.sa/en/components/card) and [ListItem](https://design.percent.sa/en/components/list) with `onSelect`: the press button is described by the description and the body (Card) or the trailing part (ListItem), so a screen reader hears the price, the state or the phone with the name. The Card body is in a `display: contents` wrapper (no layout change).

## 0.14.3

- [Button](https://design.percent.sa/en/components/button): a `link` button with `aria-pressed="true"` is bold with a full underline, so the chosen item of a list of link buttons shows.
- [DataTable](https://design.percent.sa/en/components/data-table): with `cards`, a wide group or total row no longer makes the phone cards wider than the table box.

## 0.14.2

- [PhoneInput](https://design.percent.sa/en/components/phone-input): in Arabic the country code now sits on the left of the number, as in English (a phone number reads left to right). Labels and messages keep the page direction. A visible change for Arabic pages.

## 0.14.1

- [DescriptionList](https://design.percent.sa/en/components/description-list): with `cols` and `layout` `stack` or `auto`, a column is at least 8rem (was 9rem): 2 columns from 16rem of the list, 3 from 24rem. A card in a three-column record grid at 1280 px (about 18rem wide) now shows its short money rows in 2 columns. `layout="columns"` is unchanged.

## 0.14.0

Two layout options for record pages. Both are optional and off by default. Nothing changes for existing projects.

- [Grid](https://design.percent.sa/en/components/grid): `masonry` (default false). Each child moves up into the free space of its column, so cards of very different heights leave no gaps between rows. The DOM order is the reading and tab order, and children are placed in it (the next free place after the previous child). The server renders a normal grid; after mount the grid gets `data-masonry` (rows of 1 px, no row gap) and each child gets `grid-row-end: span N` from its height plus the gap, measured with one ResizeObserver on the children (never the grid) and again on font load and when a child is added or removed. A span is written only when it changes. Works with `cols`, `min` and RTL. Use `gap` for the space, not margins. Children take the height of their content (`h-full` is ignored), and print shows a normal grid. The grid ends at the last child (a negative bottom margin takes back the last gap).
- [DescriptionList](https://design.percent.sa/en/components/description-list): `cols` 1 | 2 | 3 (default 1). The pairs stay stacked (term above details) and flow in N columns, row by row. A column is at least 9rem of the list itself (a container query: 2 columns from 18rem, 3 from 27rem), so a list in a narrow card has fewer columns, down to one. The lines between rows run across each row, a last row with fewer pairs stretches them, and `density="compact"` works. `layout` still sets each pair: `stack` as above; `columns` puts the term beside its details, in columns of at least 18rem (2 columns from 36rem, 3 from 54rem); `auto` is stacked, and side by side when each column is 28rem or more.
- [RecordSection](https://design.percent.sa/en/components/record-section): `cols`, passed to its DescriptionList, and `layout="stack"` (term above details, for short facts in columns).

## 0.13.0

Till and board parts for POS screens, work boards and counter tablets. Every new prop is optional. One visible change for existing projects: a [Kanban](https://design.percent.sa/en/components/kanban) column with no cards now shows "No items" (in Arabic "لا توجد عناصر"); before, it showed nothing. Nothing else changes for an app that does not use the new props: the new control height token has the old value (32 px) everywhere except inside `data-density="touch"`.

- [ActionBar](https://design.percent.sa/en/components/action-bar) (new): the bottom bar of a work tool. `items` (`id`, `label`, `icon`, `keyHint`, `onSelect`, `tone` default/danger, `disabled`, `group` main/end), `label` (the name of the `nav`), `className`. Equal tiles 56 px high (64 px in touch density; 72 px when any item has a key hint and the pointer is a mouse, so the key keeps clear of the edge and the label) with a 20 px icon, the label (cut, full text in `title`) and a left-to-right `Kbd` hint hidden on a coarse pointer; `end` items follow a separator and stay in view; when a tile would be narrower than 5rem the last `main` items move into a "More" menu (label and key hint per row); no items renders nothing. The bar shows the hints, the app binds the keys. Strings `more` (and `moreActions` for the menu button name).
- [Keypad](https://design.percent.sa/en/components/keypad) (new): digit keys on a touch screen for an amount or a PIN. `value` and `onValueChange` (the draft text, Western digits and ".", as `MoneyInput`), `mode` amount/pin, `decimals` (2; 0 hides the "." key), `maxLength`, `disabled`, `label`. Keys are buttons in a 3-column grid, left to right in both languages, 56 px high: amount mode has 1 to 9, ".", 0, "00" and a backspace key; pin mode has 1 to 9, 0 and backspace. A leading zero is replaced by the next digit, a second "." and a further decimal are refused, and at `maxLength` the digit keys do nothing. A hardware keyboard works only while the focus is on the page or inside the keypad (never in a text field, dialog or menu, on a key repeat, or with Ctrl, Meta or Alt), and the key is taken only when it did something. Strings `keypad.backspace`, `point`, `doubleZero`.
- [PinPad](https://design.percent.sa/en/components/pin-pad): now built on the same key grid as Keypad. The API, look and behaviour are the same.
- [Kanban](https://design.percent.sa/en/components/kanban): work-board options. `onMove` is optional (without it: no drag, no Move menu; the card actions are the content of `renderCard`). Per column: `count` (a server total; `null` shows an ellipsis), `state` (`loading`: two skeleton cards on the first read; `error`: the error line and "Try again" after the loaded cards, or an error state when there are none), `onRetry`, `empty`, `hasMore`, `loadingMore`, `onLoadMore` (a "Load more" button, and the next page also loads by itself, once per page, when the end of the column scrolls into view). Board: `fill` (the height of the parent; each column scrolls by itself), `columnWidth="fill"` (the columns share the width, at least 14rem, then the row scrolls sideways), `phone="switch"` (below 768 px one column and a switch with title and count in its own scroll box; `column` and `onColumnChange` let the app keep the shown column in the address), `density="compact"` (card padding 0.625rem). The Move button follows the touch control height. Strings `noItems`, `loadMore`, `loadFailed`.
- [Button](https://design.percent.sa/en/components/button), [Toggle](https://design.percent.sa/en/components/toggle), SegmentedControl items, the [NumberInput](https://design.percent.sa/en/components/number-input) step buttons and menu rows: the small size follows a new token `--p-control-h-xs` (32 px in every current density, so nothing changes) instead of a fixed 32 px.
- `data-density="touch"` (tokens): on a coarse pointer `--p-control-h` is 48 px, `--p-control-h-sm` and `--p-control-h-xs` are 44 px (WCAG 2.5.5); on a fine pointer the compact values (40, 32, 32). `tokens.json` has a `density.touch` group.
- [AppShell](https://design.percent.sa/en/components/app-shell): `density` also accepts `"touch"`, and `fill` makes the shell as high as the screen with `<main>` a flex column with `min-h-0`, so a page box with `flex-1 min-h-0` takes the rest and scrolls inside its own regions. Default false: no change.
- [ListItem](https://design.percent.sa/en/components/list): `onSelect` (the row is one button; the title is its text; controls in `trailing` still work) and `disabled` (dim, no press). With `href`, `href` wins.
- [Card](https://design.percent.sa/en/components/card): `onSelect` (the whole card is one button; the title is its text, 2 lines at most with the full text in `title`), `disabled`, and `media` (above the header, the full width of the card). Works with `density="compact"`.
- [Thumbnail](https://design.percent.sa/en/components/thumbnail): `size="fill"` (the full width of its box, 4:3, `object-cover`).
- [Text](https://design.percent.sa/en/components/text): `tone="danger"`.

## 0.12.0

Form and phone-tool parts for admin forms and small field apps. Every new prop is optional. One visible change for existing projects: the footer of a `FormSheet` with `side="bottom"` now shows its two buttons in two equal columns, size large (before, they sat at the end at the normal size). Nothing else changes for an app that does not use the new props.

- [LineItemsEditor](https://design.percent.sa/en/components/line-items-editor) (new): the lines of a document in a form. `lines`, `getKey`, `columns` (`header`, `cell(line, ctx)`, `width` xs/sm/md/lg/fill, `align`, `readOnly`, `card` title/field/end/hide), `caption` (`hideCaption`), `onAdd` (`addLabel`), `onRemove` (`canRemove`), `lineActions` (a "⋯" menu), `detail` (`openDetails`, `onOpenDetailsChange`), `totals`, `empty`, `loading`, `error`, `disabled`, `numbered`. Table rows, or line cards when the part (measured with ResizeObserver) is narrower than the sum of its column minimums, "#" and the buttons. Enter never submits the form from inside the editor: next editable cell, next line, and a new line from the last cell. Focus goes to the new line after an add, and to the line that took its place (else the add button) after a remove; both are announced. `ctx.next()` moves the focus on after a pick. `Field` (and `FormField`) in a cell hides its label on rows and adds the line to its accessible name; on cards the label shows. Strings `lines.add`, `line`, `remove(n)`, `details`, `number`, `added(n)`, `removed(n)`, `more`.
- [FormBar](https://design.percent.sa/en/components/form-bar) (new): the action bar at the end of a form page or a long sheet form. `summary` (a live status area), buttons as `children`, `sticky` (default true). One row from 640 px; below it the summary has its own line and the buttons share the row.
- [PinPad](https://design.percent.sa/en/components/pin-pad) (new): a short numeric code on large keys. `length` (4), `label`, `onComplete(pin)` (keys off while its promise runs, then the pad clears), `onStart`, `error` (an alert under the dots; clears them), `disabled`. Masked dots and a 3 x 4 key grid in left-to-right order in both languages. Digit keys and Backspace on a hardware keyboard work (not while a text field has the focus). Screen readers hear a count, never the digits. Strings `pinPad.clear`, `pinPad.progress(n, total)`.
- [AppShell](https://design.percent.sa/en/components/app-shell): `sidebar` is optional. Without it there is no sidebar column, no menu button and no sheet, the header row shows at every width, and `--p-sticky-top` is the header height at every width. With neither a sidebar nor a header, only `<main>` renders (a development warning). The app draws its own logo and passes it in `header`; no logo part is added.
- [Sheet](https://design.percent.sa/en/components/sheet): `size="lg"` is `min(100%, 56rem)` for a side sheet, for a document made from another document (`md`, `min(100%, 28rem)`, is the default). A bottom sheet ignores it.
- [FormSheet](https://design.percent.sa/en/components/form-sheet): `size` (as Sheet), `blocked` (why the submit is refused now: shown above the buttons with a warning icon in a status area, the submit stays visible but disabled and points to the reason; `pending` wins over it; an empty value shows nothing), `danger` (the submit is a danger button) and `cancelLabel` (the close button's text, default Cancel). A submit while `blocked` does nothing. With `side="bottom"` the two buttons fill the footer in two equal columns, size large (the visible change above).

## 0.11.0

Report parts for admin dashboards and printed reports. Every new prop is optional. Two visible changes for existing projects: a [Stat](https://design.percent.sa/en/components/stat) tile now sizes its value and padding by its own width (a tile 15rem or wider looks as before), and `TableHead scope="row"` now looks like a body cell (before, it kept the column-header look).

- [Stat](https://design.percent.sa/en/components/stat): the tile is a container (`@container`), and the value size and padding follow the tile width: from 15rem `text-3xl` with `p-5` (as before), from 12rem `text-2xl`, from 10rem `text-xl`, below 10rem `text-lg`, with `p-4` under 15rem. An amount with decimals fits a tile of 158 px (two per row on a phone, four per row at 1024 px). The label, change and hint keep their sizes. The tile takes its width from its parent (a grid cell, flex-1 or a width); in a parent that sizes to its content it is 9rem wide. The padding now sits on an inner element, so a `className` padding on the tile no longer changes it.
- [PeriodPicker](https://design.percent.sa/en/components/period-picker): `presets` (the preset buttons of the custom range, as in DateRangePicker), `weekStart` (first day of the week in the custom range calendar and in "This week"; 0 Sunday … 6 Saturday) and `clearTo` (the period a cleared custom range goes back to; default this month).
- [DataTable](https://design.percent.sa/en/components/data-table): `density="print"` for a printed report: cells `text-xs px-1 py-1`, header row `h-8 px-1` with wrapping text, no scroll box (`overflow-visible`), no cards and no sticky header. Totals and group rows take the same small cells.
- [Table](https://design.percent.sa/en/components/table): `TableHead scope="row"` looks like a body cell (`py-3`, `text-sm`, `text-fg`, normal weight, wraps), and `TableHead wrap` lets a column header wrap with its height following the text.
- [RecordSummary](https://design.percent.sa/en/components/record-summary): docs only, one report example (the totals of a period).

## 0.10.0

List parts for admin screens. No breaking change: every new prop is optional. One visible change for existing projects: the first cell of a `DataTable` row with `rowHref` is now `font-medium` at all widths (before, only on the phone cards).

- [DataTable](https://design.percent.sa/en/components/data-table): a column takes `description` (a muted second line under the value; null, undefined and "" show nothing; in the first column of a row with `rowHref` it comes after the link, and links in it stay clickable) and `cardSlot` (below 768 px only: `"end"` at the end of the title line, `"meta"` in one wrapped line under the title, `"block"` full width under the meta; no header, and a cell with no value shows nothing). The table takes `density="compact"` (cells `py-2`, header row `h-9`, card rows `p-3` with `gap-y-1`).
- [FilterBar](https://design.percent.sa/en/components/filter-bar): `collapseOnPhone` folds the filter menus below 768 px into one "Filters" button with the count of chosen values. It opens a bottom Sheet with one group per filter (checkboxes, or radios when not `multiple`) and "Clear filters". Search, `actions` and the tags stay on the bar. Above 768 px nothing changes.
- [EmptyState](https://design.percent.sa/en/components/empty-state): `variant="plain"` has no dashed frame, for an empty state inside a table, a card or a sheet. DataTable uses it for its own default empty state (before, it set `border-0` on the framed one).

## 0.9.0

Record parts for admin screens. No breaking change: every new prop is optional, and a project that takes this version sees no change until it uses one.

- [RecordSummary](https://design.percent.sa/en/components/record-summary): the 1 to 6 key facts of a record in one dense strip under its header (label, value, hint per cell), with an optional `media` slot. The cells follow the width of the strip (container queries): one row from 56rem, 3 per row from 36rem, 2 per row below. Empty values show "Not set", long text is cut at 2 lines, `href` makes a value a link, and `loading` shows skeleton cells. New strings: `recordSummary`.
- [Thumbnail](https://design.percent.sa/en/components/thumbnail): a small square image (`sm` 40 px, `md` 64 px, `lg` 96 px) with a fallback icon for no image or a load error, an optional one-line `caption`, and an optional `href` that makes the whole thumbnail a link.
- [LineItemsTable](https://design.percent.sa/en/components/line-items-table): a line takes `media` (a small image), `description` (muted lines under the name), `parts` (the sub-lines of a kit, without a price) and `extra` (chips, file thumbnails); the table takes `totals` (a TotalsList under the table, at the end side) and `empty` (text in place of the rows). They show in the phone card rows too. New strings: `lines.kitParts`.
- [DescriptionList](https://design.percent.sa/en/components/description-list) and [RecordSection](https://design.percent.sa/en/components/record-section): `layout="auto"` puts the term and the details side by side when the list or section itself is 28rem wide or more (a container query), so one in a narrow grid cell stays stacked. `layout="columns"` is unchanged (it follows the screen, from 768 px).
- [Card](https://design.percent.sa/en/components/card), DescriptionList and RecordSection: `density="compact"` for dense records (Card: `p-4`, header gap 3, `text-base` title; DescriptionList rows: `py-2`).

## 0.8.2

A layout fix. No breaking change.

- Pagination, and DataTable with pages: below the `sm` breakpoint the current page shows without its neighbours (first, gap, current, gap, last). With 9 items the bar needed 356 px and pushed pages past the edge of a 360 px phone.

## 0.8.1

A layout fix. No breaking change.

- Input with `start` or `end` content, and the parts built on it (Combobox, list search): the input no longer sets the width of its parents. In Arabic, its intrinsic width of 317 px pushed pages past the edge of a 360 px phone.

## 0.8.0

ERP parts for documents, records, forms and reports. New entry `@percentsa/ui/react-hook-form` (optional peer `react-hook-form`). No breaking change.

- [DetailLayout](https://design.percent.sa/en/components/detail-layout): a main column and a side column (2:1) that never let a wide table push the page; one column on phones. [TotalsList](https://design.percent.sa/en/components/totals-list): document totals aligned under each other.
- [LineItemsTable](https://design.percent.sa/en/components/line-items-table): document lines with product and SKU, quantity, unit price, discount, VAT and total, a returned-quantity chip, and card rows on phones.
- DataTable totals (a total row) and groupBy, groupHeader, groupTotals (row groups with subtotals) for reports.
- [FormField](https://design.percent.sa/en/components/form-field) on the new entry @percentsa/ui/react-hook-form: binds a react-hook-form field to Field (label, hint, error, ids). react-hook-form is an optional peer; @percentsa/ui alone does not need it.
- [FormSheet](https://design.percent.sa/en/components/form-sheet): an edit form in a sheet with a sticky footer, a pending state and a guard for unsaved changes. [RecordSection](https://design.percent.sa/en/components/record-section): a record's facts as text, with its edit action.
- AlertDialog without a trigger gives focus back to the element that had it before it opened (was: the page).
- [ImageField](https://design.percent.sa/en/components/image-field): an image upload with preview, replace, remove and an upload callback.
- FileDrop disabled.
- Combobox: server search (onQueryChange, loading), long lists (limit), an "add new" option (onCreate), and valueLabel for a chosen value that is not in the results.
- [PeriodPicker](https://design.percent.sa/en/components/period-picker): a month, quarter, year or custom period for reports. periodOf and periodOptions give the same periods on the server. `calendar="hijri"` gives Umm al-Qura months, quarters (3 Hijri months) and years; the value stays Gregorian ISO days, and a Hijri year or quarter label ends with the era (`hijriEra`: "AH", «هـ»).
- [TimeInput](https://design.percent.sa/en/components/time-input) (12-hour time with AM/PM, ص/م in Arabic) and [DateTimePicker](https://design.percent.sa/en/components/date-time-picker). splitTime and joinTime convert between "HH:mm" and the 12-hour clock.
- NumberInput format: how a set value shows ([TimeInput](https://design.percent.sa/en/components/time-input) shows minutes as "05").
- [SaudiPlate](https://design.percent.sa/en/components/saudi-plate) (a Saudi private plate drawing; the middle strip shows the emblem, «السعودية», K S A and the private-car circle), [PlateInput](https://design.percent.sa/en/components/plate-input) (one field with a live plate) and parsePlate.
- Calendar, DatePicker and DateRangePicker: a month list and a year list between the previous and next buttons, in the Gregorian and the Hijri calendar. The years go from min to max, else from 100 years back to 10 years forward; months outside min and max are disabled. monthNames gives the 12 month names of a year.
- DateRangePicker defaultCalendar: the calendar shown first (was always Gregorian).
- The app's own words: IbanInput uses the app's placeholder (was: the built-in one won). PhoneInput takes the country names from the strings (new key `countries`). Invoice otherLanguageStrings replaces the built-in labels of the second language. The Language page of the docs shows how to give all built-in strings.
- useSidebarRail: the parts in the Sidebar `header` and `footer` know whether the sidebar is an icon rail. In the phone sheet the sidebar is always expanded, so it is false there.

## 0.7.0

ERP parts for app shells and lists. No breaking change: without the new props, components render as in 0.6.0.

- [TimeText](https://design.percent.sa/en/components/time-text), formatDateTime, formatRelative, formatTimeOfDay: dates and times in Riyadh time, 12-hour clock, relative words, the exact value on hover or tap.
- formatMoney and Money: decimals up to 6 for unit prices (maxDecimals) and brackets for negative amounts (accounting). formatPhone, phoneLinks and [PhoneText](https://design.percent.sa/en/components/phone-text): phone numbers for display, with call and WhatsApp links.
- formatMoney and Money: a result of zero has no minus sign (was "-0.00"), and a non-finite amount shows "—" (was "NaN").
- [StatusBadge](https://design.percent.sa/en/components/status-badge): a badge with a coloured dot in five tones; the colour is on the dot only. EmptyState tone="error" with a retry button. [NotFound](https://design.percent.sa/en/components/page-states) and [Forbidden](https://design.percent.sa/en/components/page-states) page states.
- [PageHeader](https://design.percent.sa/en/components/page-header): page title, status badges, a meta line, a back link, one primary action, secondary actions and a "⋯" menu; optional sticky. Menu items take a description (for example why an item is disabled).
- Calendar mode="range" and [DateRangePicker](https://design.percent.sa/en/components/date-range-picker) (size="sm" for toolbars): a date range with the presets today, yesterday, last 7 days, last 30 days, this week, this month and last month.
- DataTable: rowHref (the whole row opens the record), rowActions (a "⋯" menu per row) and cards (each row is a card below 768 px).
- [ColumnsMenu](https://design.percent.sa/en/components/columns-menu) (show and hide columns), DataTable hiddenColumns, a rows-per-page choice and a sticky header. FilterBar actions: the list toolbar's controls at the end of the bar.
- [PrintArea](https://design.percent.sa/en/components/print-area) and usePrint: print one part of a page on A4 (portrait or landscape) with a header on every page.
- PercentProvider location: a clicked link shows a pending state at once, until the new page is there. Sidebar, menus, breadcrumbs, cards, list rows and table row links get it.

## 0.6.0

The logo on a grid (spec docs/brand-remake.md D9, §4): 1 square = 100 units, so every size is a round number. The shapes and the motion do not change; their sizes do.

**Breaking:** the logo, `MARK_PATH` and `SLASH_RUN` change.
- The icon is 3 × 3 squares (`MARK_PATH` 292 × 292, `MARK_W`, `MARK_H` 292); its slash runs 2 across for 3 down. `SLASH_RUN` is 0.6667 (was 0.7157), so the slash wipes are a little steeper.
- Round-join stroke 8 (was 6.63): `LOGO_STROKE`, and the new `MARK_STROKE` in ui.
- The English word is as high as the icon (x-height 200, ascender and descender 50). The Arabic word is as wide as the English, with a long س; in the row version the icon is exactly in the middle.
- Gaps and clear space 1 square (`LOGO_SQUARE` 100); the stacked version uses half-size words; its minimum size is 48 px (was 44 px).
- `LOADER_VIEWBOX` is `-620 -50 1240 400` (was `-400 -40 800 300`): the loader is wider for its height.

Packages
- tokens: `LOGO_SIZES` (the grid) and `LOGO_SIZES_0_5` (the 0.5 sizes, kept for a rollback; a test checks that they give the 0.5.1 output), `buildLogo(sizes)` and `buildLoader(sizes)`.
- ui: `Spinner` draws its parts from `MARK_PATH`.

Docs
- Brand page: the construction drawn on the grid, the new sizes, clear space and minimum sizes. The SVG downloads are new.

## 0.5.1

React Server Components (Next.js App Router) support. The first release published from GitHub Actions with npm trusted publishing (npm adds provenance). No breaking change: every export keeps its name.

Packages
- `ui` and `motion` ship one ESM file per source file instead of one bundle. Client modules (hooks, context, events) start with `"use client"`; the package index and the plain modules do not.
- Functions and constants moved to modules without the directive, so a server component can call them: `formatMoney`, the `RIYAL_*` constants, `buttonClass`, `formatNumber`, `FIELD_BOX`, `TEXT_BOX`, `MENU_ITEM`, `acceptsFile`, `formatFileSize`, `paginationRange`, `THEME_SCRIPT`, `initials`, `readConsent`, `MARK_*`, and in motion `counterValue`, `magnetOffset`, `slashRunPercent`, `boostTarget`, `easeRate`, `loopHeadroom`.
- Relative imports in `dist` (JS and declarations) end in `.js`: TypeScript `"moduleResolution": "nodenext"` and `node16` now work, not only `bundler`.
- New type export: `ButtonSize`.

Docs
- README: how to use the packages in React Server Components, and `PercentProvider` in a client file of the app.
- Server components page (Foundations): what works in a server component and what needs a client component, the provider setup, a server page and a client component for events. The samples build in Next.js 16.

## 0.5.0

First public release: the code is MIT licensed, the packages are public on npm, and installing needs no token. From 0.5.1, releases publish from GitHub Actions with npm trusted publishing (no token), so npm adds provenance. Includes 0.4.1, which was not published alone.

The Percent logo remake (spec docs/brand-remake.md): the % icon with the Arabic and English wordmarks, in 7 versions from one geometry.

**Breaking:** `Wordmark` is removed; use `Logo`. Without a brand, SiteHeader and AuthLayout now show the icon + the page language (`icon-en` or `icon-ar`).

**Breaking:** no font files in the packages: `@percentsa/tokens/fonts.css` and `@percentsa/tokens/fonts/*` are removed, and the tokens package no longer depends on the Geist font packages. The defaults of `--p-font-sans`, `--p-font-sans-ar` and `--p-font-mono` are the device's fonts. A project loads its own fonts and sets the three variables (Percent's projects: Geist, Thmanyah Sans, Geist Mono).

Packages
- Published to npm instead of GitHub Packages: remove the `@percentsa:registry` line from `.npmrc`.
- `license: MIT`, a README and the LICENSE in each package. `TRADEMARKS.md`: the Percent name and logo (icon, wordmarks, versions, loader, spinner shape) are not covered by the license.

Tokens
- `logo.ts`: the logo geometry (`LOGO_ICON`, `LOGO_ARABIC`, `LOGO_ENGLISH`, `LOGO_STROKE`, `LOGO_SQUARE`), `quadPath`, `visibleBox`, `LOGO_VERSIONS` and `logoLayout(version)`.
- `logo-motion.ts`: the loader loop (`LOADER_STAGES`, `LOADER_LOOP_MS`, `LOADER_VIEWBOX`) and `logoLoaderFrame(ms)`, so the component and video renders use the same frames.

UI
- `Logo version`: `icon`, `en`, `ar`, `icon-en`, `icon-ar`, `row` (Arabic | icon | English) and `stack` (icon on the right, Arabic above English). `currentColor`, never mirrored.

Motion
- `LogoLoader`: the 7.2 s loop logo → Arabic → logo → English → logo. It plays only on screen with the tab visible; the server and reduced motion show the still icon.

Docs
- Brand page (clear space, minimum sizes, versions, do and don't, downloads) and SVG downloads of every version in white and black.
- Install without a token; the registry URL is `https://design.percent.sa/r/{name}.json`. The docs site loads its own fonts (Geist, IBM Plex Sans Arabic, Geist Mono).

## 0.4.1

Site layout options, so a project with a capped page width (for example 1440 px) can use SiteHeader and SiteFooter. Without the new props the output is the same as 0.4.0. Not published alone: these changes came out in 0.5.0.
- SiteHeader `position`: `"fixed"` (default), `"sticky"` or `"static"` (in the flow, no bar classes, no scroll listener). New `className` on the `<header>`.
- SiteHeader and SiteFooter `width`: the content width of `<Container size>` (`sm`, `md`, `lg`, `xl`, default `full`). Only the side padding changes, so backgrounds and borders stay full width. New type `SiteWidth`.
- SiteHeader without `links`: no phone menu, no empty "Main navigation", and the actions stay visible on phones.

## 0.4.0

Brands (spec docs/branding.md): any project sets its colors, fonts, corner radius and logo without a fork. Without brand settings the output is the same as 0.3.1 (percent.sa checked: same server HTML and computed styles).

Tokens
- `data-theme` is the mode only: `dark` (also without the attribute), `light`, or new `system` (follows the device).
- `brandCss(brand)` writes a project's brand file from one object (`dark`, `light`, `vars`); load it after the design-system CSS. A color set only for dark gets Percent's light value in light mode. `checkBrand(brand)` returns the color pairs that fail WCAG AA.
- New colors `danger-fg` (text on `danger`) and `success`; for Percent they keep today's look.
- `--p-font-sans-ar` (Arabic pages); a brand sets it next to `--p-font-sans`.
- Small radii are tokens (`--p-radius-sm|md|lg|xl`, Tailwind's values), so `rounded-md`/`rounded-lg` follow a brand.

UI
- `PercentProvider brand={{ mark, wordmark, spinner }}` and `useBrand()`: SiteHeader, the phone menu, SiteFooter, AuthLayout and EmptyState use the brand's logo; an empty slot takes the other slot. With a brand, Spinner (and Button `loading`) is a ring unless `spinner` is given.
- SiteFooter (issue #7): optional `brand`, `contact`, `groups` (link columns), `social`, `notice`, `badges` (`null` hides "Made in KSA"), `children`, `className`; `links` is optional.
- `ThemeSwitch` (System, Light, Dark), `useTheme()` and `THEME_SCRIPT` (in `<head>`, applies the stored choice before first paint).
- Selected and active states use `primary` everywhere (radio, choice card, slider, tabs line, steps, timeline, progress). The danger Button uses `danger-fg`; Alert success uses `success`.
- Charts: series colors from `--p-chart-1…5` (fallback: today's greys); patterns stay on, `patterns={false}` removes dashes and hatches. Bar and slice fills have five styles, so series 1–15 differ with five brand colors.
- AlertDialog: `onAction` may return a Promise (the dialog waits, the button shows loading, a rejection keeps it open).
- `toast({ action: { label, onClick } })` for "Undo". Menu items take `href` and `target` (through the provider link). Popover, HoverCard and Tooltip take `side="start" | "end"`. `headingLevel` on Card, TicketView, Invoice and Kanban.

Motion
- SlashReveal and the success wipe take the angle from `--p-slash-run` (the server HTML has `--p-aspect`, the CSS makes the run).
- `ScrambleProvider noise` sets the Latin scramble characters.
- The success wipe band and the ScenePlayer dot use `primary`.

## 0.3.1

Bug fixes from a review of every component (2026-10-20). No change for current percent.sa usage.

Forms
- OtpInput: a letter no longer moves focus to the next box, and `onValueChange` gets digits only (Radix applied `sanitizeValue` to paste only). Arabic digits typed in a box become Western digits.
- OtpInput in a Field: the label names the boxes, the hint and error are linked, and the boxes show the error border.
- MoneyInput: in Arabic the Riyal sign is on the left of the number again.
- NationalIdInput, CrInput, VatInput, IbanInput, MoneyInput: a key in a full field is refused (before, the last character was dropped). In money, a second "." is refused.
- NationalAddress: the caret stays in place when a character is refused or changed.
- Combobox: with no text and no highlighted item, Enter clears the value (before, it chose the first item). A click on the list padding no longer closes the list. Its hidden input gets `disabled` and `form`.
- DatePicker: the hidden input gets `disabled` and the new `form` prop; inside a Field the trigger is described by the chosen date.
- IBAN: `isSaudiIban` accepts letters in the account part (SA2!n2!n18!c).
- NumberInput: the step buttons do nothing when `readOnly`.
- FileDrop: after a file is removed, focus goes to the file input; a form reset clears the list.
- PasswordInput: the toggle no longer says "pressed" in addition to its changed name.
- ChoiceCardGroup: the name is the label only; the description is linked.
- SettingsRow with `controlId`: no group (the label was read twice); controls that use `useFieldControl` get the description.

Data display
- Invoice: `qr` needs `seller.vatNumber` (type); a QR that cannot be made is left out with a console error, the page no longer crashes.
- Charts: a missing value (null, undefined, "") breaks the line or area and shows "—" (before, 0). A series with one point shows a marker. Very large data no longer throws (no spread in min/max); a pointer move in the same row does not render again.
- DataTable: the sort and the selection checks are faster (memo, Set). Tree: open checks use a Set.
- TicketView: initials are the same as Avatar ("ال" rule).
- JsonViewer: Date shows as ISO text, Map as an object, Set as an array.
- CodeBlock: a block without a file name or language is a group named "Code". DonutChart: the hidden table has a "Category" header.
- Kanban: valid list HTML in an empty column. AvatarGroup: the ring has the Card colour inside a Card.

Layout and text
- PercentProvider `strings`: groups (for example `errors`) merge one level deep, so one changed error text keeps the others.
- SiteFooter: a long email wraps. NavLinks: unique keys when `links` and `legal` share an address.
- Link: `asChild` with `external` keeps the child's classes, `target` and `rel`.

Motion
- Text decode (`switch-controller`) shows the final text at once under reduced motion.
- Counter: no flash of the final number before counting (start state hidden under `html.js`).
- Marquee pauses its CSS loop off screen. Magnet listens to the pointer only while on screen. RevealText reads all positions before it writes.

Tokens
- `contrast()` accepts `#rgb` and throws a clear error for values it cannot read.

## 0.3.0

Motion (owner decisions in docs/motion-2.md; every part: reduced motion, RTL, no hidden content without JavaScript)
- `RevealText` (@percentsa/motion): headings rise word by word, line by line; Arabic words are never split.
- `NumberRoll` (@percentsa/motion): digits roll to a changed value (prices, totals); screen readers get the value only.
- Tabs, SegmentedControl, Sidebar: one indicator slides to the active item (before JavaScript the item draws its own state).
- `useFlip` (@percentsa/ui): items glide to their new place; used by Kanban, List (`data-flip` on ListItem) and FilterBar tags.
- Page transitions (@percentsa/motion CSS): opt in with `data-page-transition="fade"` or `"slash"` on `<html>` and React Router `viewTransition`; the docs use `slash`.
- `p-slash-hover` (@percentsa/motion CSS): opt-in hover and focus fill at the slash angle for outline/ghost buttons and links (not primary buttons).
- Sheet: drag to close on touch and pen (a handle on bottom sheets).
- Sheet drag does not start on sliders, text fields, horizontal scrollers, menus opened from the sheet or parts marked `data-sheet-no-drag`; it ends when the sheet closes during a drag; a controlled sheet that stays open springs back.
- `p-slash-hover`: browsers without `lh` or `atan()` (Chrome < 111, Safari < 16.4, Firefox < 120) get a plain fill.
- The sliding indicator is measured in sub-pixels (also in a scrolled list and inside a Dialog that pops in).
- `useFlip` does not take focus from an element that got focus in the same change (autoFocus); List measures only when its order changes.
- `RevealText` takes one plain string: it cannot wrap other elements (for example percent.sa's `<Sx>`).

UI
- `getSaudiIdType()`: "citizen" (national ID), "resident" (iqama) or null; `isNationalId()` uses it (PR #4, nfnot).

Build
- CI and release run on the self-hosted runner (with Node for the Node load test); registry paths use "/" on Windows; the Node load test imports by file URL (PR #4).

## 0.2.1

Docs
- Public: no password, search engines may index the pages; component pages have a description. The registry (`/r/*.json`, component source) is public too; `components.json` needs no headers.
- Server: `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`, `Vary: Cookie` on pages; unknown registry names are 404.

Packages
- `@percentsa/ui` and `@percentsa/motion` name `@percentsa/tokens` as a peer dependency (their CSS uses the tokens). The release workflow updates bun.lock after setting the version, so the published range is the release's own.

UI
- IbanInput, MoneyInput, NumberInput, NationalIdInput, CrInput, VatInput: the caret stays in place when an edit in the middle reformats the value.
- NumberInput steps: a value off the step grid goes to the next or previous grid value (grid from `min`, else 0).
- SearchInput: a Field label or `aria-labelledby` names it (the default "Search" name only when nothing else does).
- Input with adornments: no error border for `aria-invalid="false"`.
- Checkbox, Switch, RadioGroup: the description is linked with `aria-describedby`; the name is the label only.
- FileDrop (one file): a refused file keeps the file chosen before; error border while an error shows; new prop `aria-invalid`.
- PhoneInput: with a `name`, the form also posts the country (`countryName`, default `${name}-country`), also without JavaScript. A phone issue sets `aria-invalid` even when the app passes "false".
- Slider with two thumbs: each thumb has its own name (Minimum / Maximum, or `thumbLabels`); new strings `minimum`, `maximum`.
- Combobox: Arrow Down / Arrow Up open the list on the chosen item, else on the first / last item.
- Calendar on its own: the view follows `value` to its month.
- `toast()` while no `<Toaster>` is mounted is dropped (no pile of old toasts later): place one Toaster in the root layout.
- SiteHeader: the desktop nav is named "Main navigation" (new string `mainNavigation`); the phone menu keeps "Menu".
- Accordion: closed panels are in the server HTML (hidden) and their content mounts at page load; the browser's find-in-page opens the panel with the match (browsers with `beforematch`; others keep closed panels plainly hidden); the open/close animation no longer measures heights.
- Combobox: the highlighted option stays in view in a long list.
- AppShell: new prop `embedded` (no `<header>`/`<main>` landmarks and no skip link, for a shell inside a page that has its own).

Motion
- Marquee: the scroll boost runs frames only during and just after a scroll.

## 0.2.0

Stage 2 (docs/stage2.md):
- Data display: `Card`, `Table`, `DataTable` (sort, select, paginate, loading, empty; client or server data), `List`/`ListItem`, `DescriptionList`, `Stat`, `Timeline`, `Accordion`, `Tree`, `Avatar`/`AvatarGroup`, `CodeBlock`, `JsonViewer`.
- Boards and calendars: `Kanban` (drag and drop + a "Move" menu that reorders in the column and moves to other columns, without a mouse), `CalendarView` (Gregorian/Hijri month with events, agenda on phones).
- Charts (own SVG, black and white, mirrored in Arabic, keyboard tooltip, hidden data table): `LineChart`, `AreaChart`, `BarChart`, `DonutChart`, `Sparkline`, `ChartLegend`.
- App patterns: `AppShell`, `Sidebar`, `CommandPalette` + `useCommandShortcut`, `FilterBar`, `SettingsSection`/`SettingsRow`, `AuthLayout`.
- Invoices and support: `Invoice` (bilingual tax invoice, print styles; `qr` needs `timestamp`), `invoiceTotals` (halalas), `zatcaTlv` (empty seller, VAT number or time is an error), `QrCode` and `ZatcaQr` (black on white in every theme), `TicketView`.
- New dependency of `@percentsa/ui`: `uqr` (QR encoder, MIT).

## 0.1.1

Tokens
- `fg-3` is #7e7e7e (dark) and #696969 (light); light `warning` is #935e00. Text in menus, popovers, dialogs and toasts (`surface-2`) passes WCAG AA.

UI
- Calendar / DatePicker: with `min`/`max`, focus starts on a day that can be chosen; arrow keys after the month buttons stay in the new month.
- Combobox: the list is a popover layer: Escape inside a dialog closes only the list, and parents with `overflow: hidden` no longer clip it.
- Button `loading`: keeps focus and its name (aria-disabled), says "Loading", ignores clicks and form submits.
- SegmentedControl: always one item chosen, also without `value`.
- PhoneInput: Arabic country menu shows "(+966)".
- NumberInput, IbanInput, NationalIdInput, CrInput, VatInput, PasswordInput: the app's `className` is kept. Digit inputs accept pasted numbers with spaces.
- `cn()`: later `rounded-*`/`shadow-*` utilities replace the token ones.
- Menus and lists: a visible highlight for the active item.
- Tabs: no scroll bar under the tabs in Chrome. CopyButton: no error without clipboard. SiteFooter: the year in Riyadh.

Motion
- Marquee: a pause button (WCAG 2.2.2), pause on keyboard focus, new prop `labels`; reduced motion: no edge fade.
- ScrambleText: links around it keep their underline.
- Reveal: elements taller than five screens show; printing shows everything; the slash wipe follows `:dir(rtl)`.

Docs
- Password on every path except /healthz, also the built files (own Bun server); the server does not start without `DOCS_PASSWORD`. New page: all components on one page.

## 0.1.0

First release: stage 1 of docs/spec.md (foundations, brand, text, layout, actions, forms, Saudi forms and dates, overlays, feedback, navigation, Saudi and bilingual kit, motion, utilities).
