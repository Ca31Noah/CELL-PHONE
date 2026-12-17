<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@cellphone.test');

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => env('ADMIN_NAME', 'Carlos'),
                'password' => Hash::make(env('ADMIN_PASSWORD', 'carl3101..')),
                'role' => UserRole::Admin,
            ],
        );

        $this->call(CatalogoSeeder::class);
    }
}
