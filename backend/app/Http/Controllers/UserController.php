<?php

namespace App\Http\Controllers;

use App\Models\Test;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    public function register(Request $request)
    {

        $validation = Validator::make($request->all(), [
            'fullName' => ['required'],
            'email' => ['email', 'unique:users'],
            'phone_number' =>  ['required', 'unique:users'],
            'password' => ['required', 'min:8'],
            'yearOfBirth' => ['required'],
            'exams' => ['required'],
            'city' => ['required'],
            'country' => ['required']
        ]);

        if ($validation->fails()) {
            return json_encode([
                'status' => false,
                'errors' => $validation->errors()
            ]);
        }

        $platform = $this->detectPlatform($request->userAgent());
        $device_token = "";


        if ($platform && ($platform === 'iOS' || $platform === 'Android')) {
            $device_token = bin2hex(random_bytes(50));
        }
        $user = User::create([
            'full_name' => $request->fullName,
            'email' => $request->email,
            'phone_number' => $request->phone_number,
            'password' => $request->password,
            'school_name' => $request->schoolName,
            'year_of_birth' => $request->yearOfBirth,
            'city' => $request->city,
            'country' => $request->country,
            'exam_type' => json_encode($request->exams),
            'platform' => $platform,
            'device_token' => $device_token

        ]);

        if ($user) {
            // Automatically authenticate the user after registration
            $tokenName = $platform . '-token';
            $token = $user->createToken($tokenName, ['*'], now()->addDays(30));

            return response()->json([
                'status' => true,
                'message' => 'Registration successful',
                'user' => [
                    'id' => $user->id,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'phone_number' => $user->phone_number,
                    'role' => $user->role,
                    'platform' => $user->platform,
                    'device_token' => $user->device_token
                ],
                'access_token' => $token->plainTextToken,
                'token_type' => 'Bearer'
            ], 201)->cookie('auth_token', $token->plainTextToken, 60 * 24 * 30, '/', null, false, true, false, 'None');
        } else {
            return response()->json([
                'status' => false, 
                'message' => 'Error occurred while signing up. Try again'
            ], 500);
        }
    }


    function detectPlatform($userAgent)
    {
        if (str_contains($userAgent, 'iPhone') || str_contains($userAgent, 'iPad')) {
            return 'iOS';
        }

        if (str_contains($userAgent, 'Android')) {
            return 'Android';
        }

        return 'Web';
    }

    public function login(Request $request)
    {
        $validation = Validator::make($request->all(), [
            'email_or_phone' => ['required'],
            'password' => ['required'],
            'remember' => ['boolean']
        ]);

        if ($validation->fails()) {
            return response()->json([
                'status' => false,
                'errors' => $validation->errors()
            ], 422);
        }

        // Determine if input is email or phone number
        $loginField = filter_var($request->email_or_phone, FILTER_VALIDATE_EMAIL) ? 'email' : 'phone_number';
        
        // Attempt to authenticate the user
        $user = User::where($loginField, $request->email_or_phone)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid credentials'
            ], 401);
        }

        // Determine token expiration based on remember me
        $remember = $request->boolean('remember', false);
        $tokenName = $this->detectPlatform($request->userAgent()) . '-token';
        
        // Create token with appropriate expiration
        // If remember is true, token expires in 30 days, otherwise in 1 day
        $token = $remember 
            ? $user->createToken($tokenName, ['*'], now()->addDays(30))
            : $user->createToken($tokenName, ['*'], now()->addDay());

        return response()->json([
            'status' => true,
            'message' => 'Login successful',
            'user' => [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'email' => $user->email,
                'role' => $user->role,
                'platform' => $user->platform,
                'device_token' => $user->device_token
            ],
            'access_token' => $token->plainTextToken,
            'token_type' => 'Bearer'
        ], 200)->cookie('auth_token', $token->plainTextToken, 60 * 24, '/', null, false, true, false, 'None');  // secure=false for localhost, sameSite=None for cross-origin
    }

    public function getUserProfile(Request $request)  {
        $user = $request->user();
        return $user;
    }

    public function getUserTestHistory(Request $request)  {
        $user = $request->user();

        $tests = Test::where('user_id', $user->id)->get();
        return response()->json([
            'tests' => $tests
        ]);
    }

    public function logout(Request $request)
    {
        // Revoke the current access token
        $request->user()->currentAccessToken()->delete();
    

        return response()->json([
            'status' => true,
            'message' => 'Logged out successfully'
        ], 200)->cookie('auth_token', '', -1, '/', null, false, true, false, 'None');
    }


}