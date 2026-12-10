<?php

namespace App\Enums;

enum UserRole: string
{
    case Manager = 'manager';
    case Consultant = 'consultant';
}
