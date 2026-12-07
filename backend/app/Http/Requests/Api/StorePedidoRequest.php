<?php

namespace App\Http\Requests\Api;

use App\Enums\TipoEntrega;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePedidoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'cliente.nombre' => ['required', 'string', 'max:120'],
            'cliente.telefono' => ['required', 'string', 'max:40'],
            'cliente.email' => ['nullable', 'email', 'max:120'],
            'entrega' => ['required', Rule::enum(TipoEntrega::class)],
            'direccion' => ['nullable', 'required_if:entrega,envio', 'string', 'max:255'],
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.modelo_id' => ['required', 'integer', 'exists:modelos,id', 'distinct'],
            'items.*.cantidad' => ['required', 'integer', 'min:1', 'max:10'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'cliente.nombre.required' => 'Ingresá tu nombre.',
            'cliente.telefono.required' => 'Ingresá un teléfono de contacto.',
            'direccion.required_if' => 'Ingresá la dirección de envío.',
            'items.required' => 'El pedido no tiene equipos.',
            'items.*.cantidad.min' => 'La cantidad debe ser al menos 1.',
        ];
    }
}
