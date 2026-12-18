import * as React from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";
import { fmtShort, formatShortDate, todayInCalendar, monthLabel, monthGrid, buildICS } from "@/core/date";