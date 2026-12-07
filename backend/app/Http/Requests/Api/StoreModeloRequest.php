<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreModeloRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'marca' => trim((string) $this->input('marca')),
            'nombre' => trim((string) $this->input('nombre')),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'marca' => ['required', 'string', 'max:60'],
            'nombre' => [
                'required',
                'string',
                'max:80',
                Rule::unique('modelos', 'nombre')
                    ->where(fn ($query) => $query->where('marca', $this->input('marca'))),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nombre.unique' => 'Ya existe un modelo con esa marca y nombre.',
        ];
    }
}
