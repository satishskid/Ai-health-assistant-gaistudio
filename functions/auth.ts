// Cloudflare Worker for Authentication
// This file handles user registration, login, and authentication

interface Env {
  AUTH_DB: D1Database;
  AUTH_KV: KVNamespace;
  JWT_SECRET: string;
}

// User interface
interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  password_hash: string;
  created_at: string;
  last_login: string | null;
}

// Session interface
interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

// JWT payload
interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  exp: number;
  sessionToken: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    
    // Handle CORS
    if (request.method === 'OPTIONS') {
      return handleOptions();
    }
    
    // Check if JWT_SECRET is set
    if (!env.JWT_SECRET) {
      return jsonError('Server configuration error: JWT_SECRET not set', 500);
    }
    
    try {
      // Route handling
      if (path === '/api/auth/register' && request.method === 'POST') {
        return await handleRegister(request, env);
      } else if (path === '/api/auth/login' && request.method === 'POST') {
        return await handleLogin(request, env);
      } else if (path === '/api/auth/verify' && request.method === 'GET') {
        return await handleVerify(request, env);
      } else if (path === '/api/auth/logout' && request.method === 'POST') {
        return await handleLogout(request, env);
      } else {
        return jsonError('Not Found', 404);
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      return jsonError('Internal Server Error', 500);
    }
  }
};

// Handle user registration
async function handleRegister(request: Request, env: Env): Promise<Response> {
  try {
    const body = await request.json() as any;
    const { email, password, name, role } = body;
    
    // Validate input
    if (!email || !password || !name || !role) {
      return jsonError('Missing required fields', 400);
    }
    
    // Check if user already exists
    const existingUser = await env.AUTH_DB.prepare(
      'SELECT id FROM users WHERE email = ?'
    ).bind(email).first();
    
    if (existingUser) {
      return jsonError('User already exists', 409);
    }
    
    // Hash password (in a real implementation, use a proper hashing library like bcrypt)
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const passwordHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    // Generate user ID
    const userId = crypto.randomUUID();
    
    // Insert new user
    await env.AUTH_DB.prepare(
      'INSERT INTO users (id, email, name, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(
      userId,
      email,
      name,
      role,
      passwordHash,
      new Date().toISOString()
    ).run();
    
    // Create session
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const sessionToken = crypto.randomUUID();
    
    const session: Session = {
      id: sessionId,
      user_id: userId,
      token: sessionToken,
      expires_at: expiresAt.toISOString(),
      created_at: new Date().toISOString()
    };
    
    // Store session in KV for fast lookup
    await env.AUTH_KV.put(`session:${sessionToken}`, JSON.stringify(session), {
      expirationTtl: 24 * 60 * 60 // 24 hours
    });
    
    // Create JWT token
    const token = await createJWT({ 
      sub: userId, 
      email, 
      role, 
      sessionToken
    }, env.JWT_SECRET);
    
    // Return user data without password
    const user = {
      id: userId,
      email,
      name,
      role,
      createdAt: new Date().toISOString(),
      lastLogin: null
    };
    
    return jsonResponse({ user, token });
  } catch (error: any) {
    console.error('Registration error:', error);
    return jsonError('Registration failed', 500);
  }
}

// Handle user login
async function handleLogin(request: Request, env: Env): Promise<Response> {
  try {
    const body = await request.json() as any;
    const { email, password } = body;
    
    // Validate input
    if (!email || !password) {
      return jsonError('Missing email or password', 400);
    }
    
    // Find user
    const userRecord = await env.AUTH_DB.prepare(
      'SELECT * FROM users WHERE email = ?'
    ).bind(email).first() as User | null;
    
    if (!userRecord) {
      return jsonError('Invalid credentials', 401);
    }
    
    // Verify password
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const passwordHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    if (passwordHash !== userRecord.password_hash) {
      return jsonError('Invalid credentials', 401);
    }
    
    // Update last login
    await env.AUTH_DB.prepare(
      'UPDATE users SET last_login = ? WHERE id = ?'
    ).bind(new Date().toISOString(), userRecord.id).run();
    
    // Create session
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const sessionToken = crypto.randomUUID();
    
    const session: Session = {
      id: sessionId,
      user_id: userRecord.id,
      token: sessionToken,
      expires_at: expiresAt.toISOString(),
      created_at: new Date().toISOString()
    };
    
    // Store session in KV for fast lookup
    await env.AUTH_KV.put(`session:${sessionToken}`, JSON.stringify(session), {
      expirationTtl: 24 * 60 * 60 // 24 hours
    });
    
    // Create JWT token
    const token = await createJWT({ 
      sub: userRecord.id, 
      email: userRecord.email, 
      role: userRecord.role,
      sessionToken
    }, env.JWT_SECRET);
    
    // Return user data
    const user = {
      id: userRecord.id,
      email: userRecord.email,
      name: userRecord.name,
      role: userRecord.role,
      createdAt: userRecord.created_at,
      lastLogin: new Date().toISOString()
    };
    
    return jsonResponse({ user, token });
  } catch (error: any) {
    console.error('Login error:', error);
    return jsonError('Login failed', 500);
  }
}

async function handleVerify(request: Request, env: Env): Promise<Response> {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return jsonError('Missing or invalid authorization header', 401);
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify JWT
    const payload = await verifyJWT(token, env.JWT_SECRET) as JwtPayload;
    
    // Check if session exists and is valid
    const sessionData = await env.AUTH_KV.get(`session:${payload.sessionToken}`);
    if (!sessionData) {
      return jsonError('Invalid session', 401);
    }
    
    const session: Session = JSON.parse(sessionData);
    const now = new Date();
    const expiresAt = new Date(session.expires_at);
    
    if (now > expiresAt) {
      // Session expired, remove it
      await env.AUTH_KV.delete(`session:${payload.sessionToken}`);
      return jsonError('Session expired', 401);
    }
    
    // Get user from database
    const userRecord = await env.AUTH_DB.prepare(
      'SELECT * FROM users WHERE id = ?'
    ).bind(payload.sub).first() as User | null;
    
    if (!userRecord) {
      return jsonError('User not found', 404);
    }
    
    // Return user data
    const user = {
      id: userRecord.id,
      email: userRecord.email,
      name: userRecord.name,
      role: userRecord.role,
      createdAt: userRecord.created_at,
      lastLogin: userRecord.last_login
    };
    
    return jsonResponse({ user });
  } catch (error: any) {
    console.error('Verification error:', error);
    // Let's add more detailed error information for debugging
    if (error.message) {
      console.error('Verification error message:', error.message);
    }
    return jsonError('Invalid token: ' + error.message, 401);
  }
}

async function handleLogout(request: Request, env: Env): Promise<Response> {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return jsonError('Missing or invalid authorization header', 401);
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify JWT
    const payload = await verifyJWT(token, env.JWT_SECRET) as JwtPayload;
    
    // Remove session from KV
    await env.AUTH_KV.delete(`session:${payload.sessionToken}`);
    
    return jsonResponse({ message: 'Logged out successfully' });
  } catch (error: any) {
    console.error('Logout error:', error);
    return jsonError('Logout failed', 500);
  }
}

// Helper function to decode URL-safe base64
function base64UrlDecode(str: string): string {
  // Replace URL-safe characters with standard base64 characters
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  // Add padding if needed
  while (str.length % 4) {
    str += '=';
  }
  return atob(str);
}

// Helper function to encode URL-safe base64
function base64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

async function createJWT(payload: object, secret: string): Promise<string> {
  // Create header
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };
  
  // Create encoded header
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  
  // Create encoded payload
  const encodedPayload = base64UrlEncode(JSON.stringify({ 
    ...payload, 
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60 // 24 hours expiry
  }));
  
  // Create signature
  const data = encodedHeader + '.' + encodedPayload;
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const dataBuffer = encoder.encode(data);
  
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, dataBuffer);
  const encodedSignature = base64UrlEncode(String.fromCharCode(...new Uint8Array(signature)));
  
  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

async function verifyJWT(token: string, secret: string): Promise<object> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token format');
  }
  
  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  
  // Verify signature
  const data = encodedHeader + '.' + encodedPayload;
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const dataBuffer = encoder.encode(data);
  
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );
  
  const signature = Uint8Array.from(base64UrlDecode(encodedSignature), c => c.charCodeAt(0));
  
  const isValid = await crypto.subtle.verify('HMAC', cryptoKey, signature, dataBuffer);
  if (!isValid) {
    throw new Error('Invalid signature');
  }
  
  const payload = JSON.parse(base64UrlDecode(encodedPayload));
  
  // Check expiry
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Token expired');
  }
  
  return payload;
}

// Helper functions
function jsonResponse(data: any, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}

function jsonError(message: string, status: number): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}

function handleOptions(): Response {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}