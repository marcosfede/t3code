import { T, useGT } from "gt-react";
import {
  CalendarIcon,
  CalendarPlusIcon,
  CircleCheckIcon,
  GlobeIcon,
  ListFilterIcon,
  LoaderIcon,
  MessageCircleIcon,
  TimerIcon,
} from "lucide-react";
import type { ElementType } from "react";

import {
  PullRequestFilterRadioSubmenu,
  type PullRequestFilterOption,
} from "../pullRequest/PullRequestListFilters";
import { PullRequestGlyph } from "../pullRequest/pullRequestIcons";
import { Button } from "../ui/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuSub,
  MenuSubPopup,
  MenuSubTrigger,
  MenuTrigger,
} from "../ui/menu";
import {
  countDevinSessionFilters,
  DEVIN_DATE_PRESETS,
  NO_DEVIN_SESSION_FILTERS,
  type DevinDatePreset,
  type DevinOriginFilter,
  type DevinSessionFilterSelection,
} from "./devinSessions.logic";

/** MenuRadioGroup wants a string, so "unfiltered" wears one no Devin value can be. */
const ALL = "all";

interface Option<Value extends string> {
  readonly value: Value;
  readonly label: string;
}

function CheckboxSubmenu<Value extends string>({
  label,
  Icon,
  options,
  value,
  onChange,
}: {
  label: string;
  Icon: ElementType<{ className?: string }>;
  options: ReadonlyArray<Option<Value>>;
  value: ReadonlyArray<Value>;
  onChange: (value: ReadonlyArray<Value>) => void;
}) {
  const gt = useGT();
  const [only] = value;
  return (
    <MenuSub>
      <MenuSubTrigger>
        <Icon aria-hidden className="size-3.5" />
        <span className="flex-1">{label}</span>
        <span className="text-xs text-muted-foreground">
          {value.length === 0
            ? gt`All`
            : value.length === 1
              ? options.find((option) => option.value === only)?.label
              : gt`${{ count: value.length }} selected`}
        </span>
      </MenuSubTrigger>
      <MenuSubPopup>
        {options.map((option) => (
          <MenuCheckboxItem
            key={option.value}
            checked={value.includes(option.value)}
            onCheckedChange={(checked) =>
              onChange(
                checked ? [...value, option.value] : value.filter((item) => item !== option.value),
              )
            }
          >
            {option.label}
          </MenuCheckboxItem>
        ))}
      </MenuSubPopup>
    </MenuSub>
  );
}

/** The filters of Devin's own session list that its API can apply. */
export function DevinSessionFiltersMenu({
  selection,
  onChange,
}: {
  selection: DevinSessionFilterSelection;
  onChange: (selection: DevinSessionFilterSelection) => void;
}) {
  const gt = useGT();
  const ORIGIN_LABELS: Record<DevinOriginFilter, string> = {
    webapp: "Web",
    api: "API",
    cli: "CLI",
    desktop: gt`Desktop`,
    ios: "iOS",
    automation: gt`Automation`,
    code_scan: gt`Code scan`,
    slack: "Slack",
    jira: "Jira",
    linear: "Linear",
    teams: "Teams",
    pylon: "Pylon",
  };

  const DATE_PRESET_LABELS: Record<DevinDatePreset, string> = {
    today: gt`Today`,
    last_week: gt`Last week`,
    last_2_weeks: gt`Last 2 weeks`,
    last_month: gt`Last month`,
  };

  function radioOptions<Value extends string>(
    Icon: ElementType<{ className?: string }>,
    options: ReadonlyArray<Option<Value>>,
  ): ReadonlyArray<PullRequestFilterOption<Value | typeof ALL>> {
    const all: Option<typeof ALL> = { value: ALL, label: gt`All` };
    return [all, ...options].map((option) => ({ ...option, Icon }));
  }

  const AUTOMATION_OPTIONS = radioOptions(TimerIcon, [
    { value: "automations", label: gt`Only automations` },
    { value: "not_automations", label: gt`No automations` },
  ]);
  const DATE_OPTIONS = DEVIN_DATE_PRESETS.map((value) => ({
    value,
    label: DATE_PRESET_LABELS[value],
  }));

  const filterCount = countDevinSessionFilters(selection);
  const set = <Key extends keyof DevinSessionFilterSelection>(
    key: Key,
    value: DevinSessionFilterSelection[Key],
  ) => onChange({ ...selection, [key]: value });
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>
        <ListFilterIcon className="size-4" />
        <span>
          <T>Filters</T>
        </span>
        {filterCount > 0 ? (
          <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground tabular-nums">
            {filterCount}
          </span>
        ) : null}
      </MenuTrigger>
      <MenuPopup align="end" side="bottom">
        <CheckboxSubmenu
          label={gt`Session type`}
          Icon={MessageCircleIcon}
          options={[
            { value: "agent", label: gt`Agent` },
            { value: "ask", label: gt`Ask` },
          ]}
          value={selection.sessionType}
          onChange={(value) => set("sessionType", value)}
        />
        <PullRequestFilterRadioSubmenu
          label={gt`Automation`}
          value={selection.automation ?? ALL}
          options={AUTOMATION_OPTIONS}
          onChange={(value) => set("automation", value === ALL ? null : value)}
        />
        <CheckboxSubmenu
          label={gt`Origin`}
          Icon={GlobeIcon}
          options={Object.entries(ORIGIN_LABELS).map(([value, label]) => ({
            value: value as DevinOriginFilter,
            label,
          }))}
          value={selection.origin}
          onChange={(value) => set("origin", value)}
        />
        <CheckboxSubmenu
          label={gt`Status`}
          Icon={LoaderIcon}
          options={[
            { value: "running", label: gt`Running` },
            { value: "exit", label: gt`Inactive` },
          ]}
          value={selection.status}
          onChange={(value) => set("status", value)}
        />
        <CheckboxSubmenu
          label={gt`Pull requests`}
          Icon={PullRequestGlyph.pullRequest}
          options={[
            { value: "open", label: gt`Open` },
            { value: "draft", label: gt`Draft` },
            { value: "merged", label: gt`Merged` },
            { value: "closed", label: gt`Closed` },
          ]}
          value={selection.prState}
          onChange={(value) => set("prState", value)}
        />
        <CheckboxSubmenu
          label={gt`Done`}
          Icon={CircleCheckIcon}
          options={[
            { value: "done", label: gt`Done` },
            { value: "notDone", label: gt`Not done` },
          ]}
          value={selection.done}
          onChange={(value) => set("done", value)}
        />
        <PullRequestFilterRadioSubmenu
          label={gt`Created time`}
          value={selection.createdTime ?? ALL}
          options={radioOptions(CalendarIcon, DATE_OPTIONS)}
          onChange={(value) => set("createdTime", value === ALL ? null : value)}
        />
        <PullRequestFilterRadioSubmenu
          label={gt`Updated time`}
          value={selection.updatedTime ?? ALL}
          options={radioOptions(CalendarPlusIcon, DATE_OPTIONS)}
          onChange={(value) => set("updatedTime", value === ALL ? null : value)}
        />
        {filterCount > 0 ? (
          <>
            <MenuSeparator />
            <MenuItem onClick={() => onChange(NO_DEVIN_SESSION_FILTERS)}>
              <T>Clear filters</T>
            </MenuItem>
          </>
        ) : null}
      </MenuPopup>
    </Menu>
  );
}
