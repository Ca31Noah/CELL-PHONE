<?php

namespace App\Http\Requests\Api;

use Illuminate\Validation\Rule;

class UpdateUnidadRequest extends StoreUnidadRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'modelo_id' => ['required', 'integer', 'exists:modelos,id'],
            'imei' => [
                'required',
                'string',
                'regex:/^\d{15}$/',
                Rule::unique('unidades', 'imei')->ignore($this->route('unidad')),
            ],
            'costo' => ['required', 'numeric', 'min:0'],
            'precio' => ['required', 'numeric', 'min:0'],
        ];
    }
}
