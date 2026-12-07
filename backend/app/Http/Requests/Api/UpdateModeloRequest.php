<?php

namespace App\Http\Requests\Api;

use Illuminate\Validation\Rule;

class UpdateModeloRequest extends StoreModeloRequest
{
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
                    ->where(fn ($query) => $query->where('marca', $this->input('marca')))
                    ->ignore($this->route('modelo')),
            ],
        ];
    }
}
