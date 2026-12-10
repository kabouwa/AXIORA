<?php

namespace App\Http;

use App\Support\BusinessRule;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\QueryException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

class ApiErrors
{
    public static function render(Throwable $error, Request $request): ?JsonResponse
    {
        if (! $request->is('api', 'api/*')) {
            return null;
        }

        if ($error instanceof BusinessRule) {
            return response()->json([
                'success' => false,
                'message' => $error->getMessage(),
                'code' => $error->rule,
                'data' => null,
            ], $error->status);
        }

        if ($error instanceof ValidationException) {
            return response()->json([
                'success' => false,
                'message' => 'Les données transmises sont invalides.',
                'code' => 'VALIDATION_ERROR',
                'data' => null,
                'errors' => $error->errors(),
            ], 422);
        }

        $status = match (true) {
            $error instanceof AuthenticationException => 401,
            $error instanceof AuthorizationException => $error->status() ?? 403,
            ($error instanceof QueryException && in_array($error->errorInfo[1] ?? null, [1451, 1452, 787], true)),
            $error instanceof UniqueConstraintViolationException => 409,
            $error instanceof HttpExceptionInterface => $error->getStatusCode(),
            default => 500,
        };
        [$code, $message] = match ($status) {
            400 => ['BAD_REQUEST', 'Bad request.'],
            401 => ['AUTH_REQUIRED', 'Veuillez vous connecter.'],
            403 => ['FORBIDDEN', 'Cette opération est interdite.'],
            404 => ['NOT_FOUND', 'Ressource introuvable.'],
            405 => ['METHOD_NOT_ALLOWED', 'This HTTP method is not supported for this endpoint.'],
            409 => ['CONFLICT', 'Les données sont liées à une ressource ou existent déjà.'],
            429 => ['TOO_MANY_ATTEMPTS', 'Trop de requêtes. Réessayez plus tard.'],
            default => ['REQUEST_FAILED', 'La requête n’a pas pu être traitée.'],
        };

        if ($code === 'REQUEST_FAILED' && config('app.debug')) {
            return null;
        }

        $authorization = $error instanceof AuthorizationException ? $error : $error->getPrevious();
        if ($status === 403 && $authorization instanceof AuthorizationException && $authorization->response()?->code()) {
            $code = $authorization->response()->code();
            $message = $authorization->getMessage();
        }

        return response()->json([
            'success' => false,
            'message' => $message,
            'code' => $code,
            'data' => null
        ], $status, $error instanceof HttpExceptionInterface ? $error->getHeaders() : []);
    }
}
