'use client';

export default function LogoutButton() {
  return (
    <div className="pt-10">
      <button 
        onClick={async () => {
          await fetch('/api/logout', { method: 'POST' });
          window.location.href = '/login';
        }}
        className="w-full text-left p-3 rounded text-pink-200 hover:bg-pink-800 hover:text-white transition"
      >
        Logout
      </button>
    </div>
  );
}