<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Requests coming from the SPA origin are the ones Sanctum treats as
     * stateful, so tests must announce them the same way a browser does.
     */
    private function asSpa(): static
    {
        return $this->withHeader('Origin', 'http://localhost:5173');
    }

    public function test_guests_get_a_json_401_instead_of_a_redirect(): void
    {
        $this->asSpa()
            ->getJson('/api/user')
            ->assertStatus(401)
            ->assertJsonPath('message', 'Unauthenticated.');
    }

    public function test_invalid_credentials_are_rejected_with_a_validation_error(): void
    {
        $user = User::factory()->create([
            'email' => 'owner@cellphone.test',
            'role' => UserRole::Admin,
        ]);

        $this->asSpa()
            ->postJson('/api/login', [
                'email' => $user->email,
                'password' => 'definitely-wrong',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');

        $this->assertGuest();
    }

    public function test_owner_can_log_in_read_the_profile_and_log_out(): void
    {
        $user = User::factory()->create([
            'email' => 'owner@cellphone.test',
            'password' => 'secret-password',
            'role' => UserRole::Admin,
        ]);

        $this->asSpa()
            ->postJson('/api/login', [
                'email' => 'owner@cellphone.test',
                'password' => 'secret-password',
            ])
            ->assertOk()
            ->assertJsonPath('email', 'owner@cellphone.test')
            ->assertJsonPath('role', UserRole::Admin->value);

        $this->assertAuthenticatedAs($user);

        $this->asSpa()
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('id', $user->id);

        $this->asSpa()
            ->postJson('/api/logout')
            ->assertNoContent();

        // The test process reuses one application instance, so cached guards
        // must be dropped before the next request reads the session like a
        // fresh HTTP request would.
        $this->app['auth']->forgetGuards();

        $this->asSpa()
            ->getJson('/api/user')
            ->assertStatus(401);
    }

    public function test_new_users_default_to_the_lowest_privilege_role(): void
    {
        $user = User::factory()->create();

        $this->assertSame(UserRole::Vendedor, $user->role);
        $this->assertFalse($user->isAdmin());
    }
}
