<?php

namespace Tests\Feature;

use App\Models\Modelo;
use App\Models\Unidad;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ModeloFotoTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsOwner(): static
    {
        return $this->actingAs(User::factory()->create());
    }

    public function test_guests_cannot_manage_model_photos(): void
    {
        $modelo = Modelo::factory()->create();

        $this->postJson("/api/modelos/{$modelo->id}/fotos", [
            'foto' => UploadedFile::fake()->image('frente.jpg'),
        ])->assertStatus(401);
    }

    public function test_owner_uploads_a_photo_to_a_model(): void
    {
        Storage::fake('public');
        $modelo = Modelo::factory()->create();

        $this->actingAsOwner()
            ->postJson("/api/modelos/{$modelo->id}/fotos", [
                'foto' => UploadedFile::fake()->image('frente.jpg', 800, 600),
            ])
            ->assertCreated()
            ->assertJsonPath('data.modelo_id', $modelo->id);

        $path = DB::table('modelo_fotos')->where('modelo_id', $modelo->id)->value('path');

        $this->assertNotNull($path);
        $this->assertStringEndsWith('.webp', $path);
        Storage::disk('public')->assertExists($path);
        $this->assertSame('image/webp', Storage::disk('public')->mimeType($path));
    }

    public function test_large_photo_is_resized_when_converted(): void
    {
        Storage::fake('public');
        $modelo = Modelo::factory()->create();

        $this->actingAsOwner()
            ->postJson("/api/modelos/{$modelo->id}/fotos", [
                'foto' => UploadedFile::fake()->image('grande.png', 3000, 2000),
            ])
            ->assertCreated();

        $path = DB::table('modelo_fotos')->value('path');
        $info = getimagesizefromstring(Storage::disk('public')->get($path));

        $this->assertSame('image/webp', $info['mime']);
        $this->assertSame(1600, $info[0]);
    }

    public function test_non_image_files_are_rejected(): void
    {
        Storage::fake('public');
        $modelo = Modelo::factory()->create();

        $this->actingAsOwner()
            ->postJson("/api/modelos/{$modelo->id}/fotos", [
                'foto' => UploadedFile::fake()->create('manual.pdf', 100, 'application/pdf'),
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['foto']);
    }

    public function test_owner_deletes_a_photo(): void
    {
        Storage::fake('public');
        $modelo = Modelo::factory()->create();

        $this->actingAsOwner()->postJson("/api/modelos/{$modelo->id}/fotos", [
            'foto' => UploadedFile::fake()->image('frente.jpg'),
        ])->assertCreated();

        $foto = DB::table('modelo_fotos')->where('modelo_id', $modelo->id)->first();

        $this->actingAsOwner()
            ->deleteJson("/api/modelos/{$modelo->id}/fotos/{$foto->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('modelo_fotos', ['id' => $foto->id]);
        Storage::disk('public')->assertMissing($foto->path);
    }

    public function test_catalog_exposes_the_first_photo(): void
    {
        Storage::fake('public');
        $modelo = Modelo::factory()->create();
        Unidad::factory()->for($modelo)->create();

        $this->actingAsOwner()->postJson("/api/modelos/{$modelo->id}/fotos", [
            'foto' => UploadedFile::fake()->image('frente.jpg'),
        ])->assertCreated();

        $path = DB::table('modelo_fotos')->value('path');

        $this->getJson('/api/store/catalogo')
            ->assertOk()
            ->assertJsonPath('data.0.id', $modelo->id)
            ->assertJsonPath(
                'data.0.foto',
                fn ($url): bool => is_string($url) && str_ends_with($url, $path),
            );
    }
}
