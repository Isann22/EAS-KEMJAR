export function PublicFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-house text-white-soft py-12 mt-auto">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <h2 className="text-xl font-heading font-semibold text-white mb-2 tracking-tight">
              JejakTani
            </h2>
            <p className="text-sm max-w-md">
              Mewujudkan transparansi data pertanian Indonesia. Platform pencatatan terbuka untuk petani, pemerintah, dan masyarakat.
            </p>
          </div>
          <div className="text-sm text-center md:text-right text-white-soft/70">
            &copy; {currentYear} JejakTani. Hak Cipta Dilindungi.
          </div>
        </div>
      </div>
    </footer>
  )
}
