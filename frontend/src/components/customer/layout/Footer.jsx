import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <div className='bg-[#f7f7f7] text-black sm:pt-12 pt-8'>
            <div className='sm:container px-4 mx-auto space-y-6'>
                <div className='flex flex-col gap-3'>
                    <h2 className='text-xl font-semibold text-gray-900'>Sitemap</h2>
                    <div className='flex flex-wrap items-center gap-4 text-gray-800'>
                        <Link to='/'>Home</Link>
                        <Link to='/products'>Products</Link>
                        <Link to='/cart'>Cart</Link>
                        <Link to='/login'>Login</Link>
                        <Link to='/register'>Register</Link>
                        <Link to='/profile'>My Profile</Link>
                        <Link to='/orders'>My Orders</Link>
                    </div>
                </div>

                <div className='flex md:flex-row flex-col-reverse gap-3 justify-between py-4 border-t border-gray-200'>
                    <span className='font-medium'>
                        &copy; {new Date().getFullYear()} ToyStore. All Rights Reserved.
                    </span>
                    <Link to='/privacy' className='font-semibold'>
                        Privacy Policy
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Footer;
