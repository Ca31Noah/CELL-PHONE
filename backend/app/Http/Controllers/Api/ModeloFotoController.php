<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreModeloFotoRequest;
use App\Http\Resources\ModeloFotoResource;
use App\Models\Modelo;
use App\Models\ModeloFoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ModeloFotoController extends Controller
{
    /**
     * Photos wider than this are downscaled before being stored.
     */
    private const MAX_ANCHO = 1600;

    public function store(StoreModeloFotoRequest $request, Modelo $modelo): JsonResponse
    {
        $path = $this->guardarComoWebp($request->file('foto'), $modelo);

        $foto = $modelo->fotos()->create([
            'path' => $path,
            'orden' => (int) $modelo->fotos()->max('orden') + 1,
        ]);

        return ModeloFotoResource::make($foto)
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Modelo $modelo, ModeloFoto $foto): Response
    {
        abort_unless($foto->modelo_id === $modelo->id, 404);

        Storage::disk('public')->delete($foto->path);
        $foto->delete();

        return response()->noContent();
    }

    /**
     * Re-encode the upload as WebP (max {@see self::MAX_ANCHO}px wide) so the
     * stored photos stay light, whatever format the browser sent.
     */
    private function guardarComoWebp(UploadedFile $file, Modelo $modelo): string
    {
        $original = @imagecreatefromstring((string) file_get_contents($file->getRealPath()));

        if ($original === false) {
            throw ValidationException::withMessages([
                'foto' => 'No se pudo procesar la imagen.',
            ]);
        }

        $imagen = $original;

        if (imagesx($imagen) > self::MAX_ANCHO) {
            $escalada = imagescale($imagen, self::MAX_ANCHO);

            if ($escalada !== false) {
                $imagen = $escalada;
            }
        }

        imagepalettetotruecolor($imagen);
        imagealphablending($imagen, false);
        imagesavealpha($imagen, true);

        ob_start();
        imagewebp($imagen, null, 82);
        $contenido = (string) ob_get_clean();

        if ($imagen !== $original) {
            imagedestroy($imagen);
        }

        imagedestroy($original);

        $path = "modelos/{$modelo->id}/".Str::uuid().'.webp';
        Storage::disk('public')->put($path, $contenido);

        return $path;
    }
}
