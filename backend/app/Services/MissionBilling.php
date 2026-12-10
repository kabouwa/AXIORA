<?php

namespace App\Services;

use App\Enums\TimesheetStatus;
use App\Models\Mission;
use App\Models\Timesheet;
use App\Support\Hundredths;

class MissionBilling
{
    public function calculate(Mission $mission): array
    {
        $hours = 0;
        $amount = 0;
        $lines = Timesheet::query()->with('assignment')->where('status', TimesheetStatus::Approved)
            ->whereHas('assignment', fn ($query) => $query->whereBelongsTo($mission))->get();

        foreach ($lines as $line) {
            $duration = Hundredths::parse($line->hours);
            $hours += $duration;
            $amount += Hundredths::charge($duration, Hundredths::parse($line->assignment->hourly_rate));
        }

        return [
            'mission_uuid' => $mission->uuid,
            'approved_hours' => Hundredths::format($hours),
            'billable_amount' => Hundredths::format($amount),
            'currency' => 'MAD',
        ];
    }
}
