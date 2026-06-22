export default function HeaderMenu() {
    return (
        <header className="bg-orange-600 text-white px-6 py-4">
            <div className="max-w-5xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-3">
                <img src="/logo.jpeg" alt="Logo" className="w-10 h-10 rounded-full object-cover" />
                <div>
                    <h1 className="text-xl font-bold leading-tight">POLLOS 33</h1>
                    <p className="text-orange-200 text-xs">El mejor pollo broaster de la ciudad</p>
                </div>
                </div>
            </div>
        </header>
    )
}
