<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUnidadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('imei')) {
            // Users paste IMEIs with spaces or dashes; store the bare 15 digits.
            $this->merge([
                'imei' => preg_replace('/[\s-]+/', '', (string) $this->input('imei')),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'modelo_id' => ['required', 'integer', 'exists:modelos,id'],
            'imei' => ['required', 'string', 'regex:/^\d{15}$/', Rule::unique('unidades', 'imei')],
            'costo' => ['required', 'numeric', 'min:0'],
            'precio' => ['required', 'numeric', 'min:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'modelo_id.exists' => 'El modelo seleccionado no existe.',
            'imei.regex' => 'El IMEI debe tener exactamente 15 dígitos.',
            'imei.unique' => 'Ya hay un equipo registrado con ese IMEI.',
        ];
    }
}
