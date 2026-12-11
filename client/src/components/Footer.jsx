import { Link } from 'react-router-dom';

function Footer({ isAuthenticated, isAdmin }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="brand">
            e-shop<span className="brand-dot">.</span>
          </Link>
          <p className="footer-desc">
            თანამედროვე ტექნიკის ონლაინ მაღაზია — ხარისხიანი სმარტფონები და
            გაჯეტები საუკეთესო ფასად.
          </p>
        </div>

        <div className="footer-col">
          <h3>ნავიგაცია</h3>
          <ul className="footer-links">
            <li>
              <Link to="/">პროდუქტები</Link>
            </li>
            <li>
              <Link to="/cart">კალათა</Link>
            </li>
            {isAdmin && (
              <li>
                <Link to="/manage">პროდუქტების მართვა</Link>
              </li>
            )}
            {!isAuthenticated && (
              <>
                <li>
                  <Link to="/login">შესვლა</Link>
                </li>
                <li>
                  <Link to="/register">რეგისტრაცია</Link>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="footer-col">
          <h3>კონტაქტი</h3>
          <ul className="footer-info">
            <li>თბილისი, საქართველო</li>
            <li>support@e-shop.ge</li>
            <li>ორშ – კვი: 10:00 – 20:00</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© {currentYear} e-shop. ყველა უფლება დაცულია.</span>
          <span>Day / Night Mode Ready</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
