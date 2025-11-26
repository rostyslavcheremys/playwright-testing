import { test, expect } from '@playwright/test';

test('Login User with correct email and password', async ({ page }) => {
    await page.goto('https://www.automationexercise.com');

    await expect(page.locator('body')).toBeVisible();

    await page.locator('a:has-text("Signup / Login")').click();
    await expect(page.locator('h2:has-text("Login to your account")')).toBeVisible();

    const email = 'user1231@gmail.com';
    const password = 'user123';
    await page.fill('input[data-qa="login-email"]', email);
    await page.fill('input[data-qa="login-password"]', password);

    await page.locator('button[data-qa="login-button"]').click();
    await expect(page.locator('a:has-text("Logged in as")')).toBeVisible();

    /*await page.locator('a:has-text("Delete Account")').click();
    await expect(page.locator('h2:has-text("ACCOUNT DELETED!")')).toBeVisible();*/
});

test('Search Product', async ({ page }) => {
    await page.goto('https://www.automationexercise.com');

    await expect(page.locator('body')).toBeVisible();

    await page.locator('a:has-text("Products")').click();
    await expect(page.locator('h2.title.text-center')).toHaveText(/All Products/i);

    const searchInput = page.locator('#search_product');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('Top');

    await page.locator('#submit_search').click();
    await expect(page.locator('h2.title.text-center')).toHaveText(/Searched Products/i);

    const products = page.locator('.features_items .product-image-wrapper');
    const count = await products.count();
    expect(count).toBeGreaterThan(0);
});

test('Add Products in Cart', async ({ page }) => {
    await page.goto('https://www.automationexercise.com');
    await page.locator('a:has-text("Products")').click();
    const cartModal = page.locator('#cartModal');

    const addProductToCart = async (productIndex: number, continueShopping: boolean) => {
        const product = page.locator('.product-image-wrapper').nth(productIndex);
        await product.scrollIntoViewIfNeeded();
        await product.hover();
        await product.locator('a.add-to-cart').nth(0).click();
        await cartModal.waitFor({ state: 'visible' });

        if (continueShopping) {
            await cartModal.locator('button:has-text("Continue Shopping")').click();
        } else {
            await cartModal.locator('a:has-text("View Cart")').click();
        }
    };

    await addProductToCart(0, true);
    await addProductToCart(1, false);

    const cartRows = page.locator('.cart_info tbody tr');
    await expect(cartRows).toHaveCount(2);

    for (let i = 0; i < 2; i++) {
        const row = cartRows.nth(i);
        const name = await row.locator('.cart_description h4 a').innerText();
        const price = Number((await row.locator('.cart_price p').innerText()).replace(/[^0-9.]/g, ''));
        const quantity = Number((await row.locator('.cart_quantity button').innerText()).replace(/[^0-9.]/g, ''));
        const total = Number((await row.locator('.cart_total p').innerText()).replace(/[^0-9.]/g, ''));
        expect(total).toBe(price * quantity);
        console.log(`Product: ${name}, Price: ${price}, Quantity: ${quantity}, Total: ${total}`);
    }
});

test('Verify Product quantity in Cart', async ({ page }) => {
    await page.goto('https://www.automationexercise.com');
    await expect(page.locator('body')).toBeVisible();

    const firstProduct = page.locator('.product-image-wrapper').first();
    await firstProduct.locator('a:has-text("View Product")').click();

    const productInfo = page.locator('.product-information, h2');
    await expect(productInfo.first()).toBeVisible();

    const quantityInput = page.locator('#quantity');
    await quantityInput.fill('4');
    await page.locator('button.cart').click();

    const cartModal = page.locator('#cartModal');
    await expect(cartModal).toBeVisible();
    await cartModal.locator('a:has-text("View Cart")').click();

    const cartQuantityCell = page.locator('.cart_quantity button').first();
    await expect(cartQuantityCell).toHaveText('4');
});


test('View Category Products', async ({ page }) => {
    await page.goto('https://www.automationexercise.com');

    const categoriesSidebar = page.locator('.left-sidebar');
    await expect(categoriesSidebar).toBeVisible();

    const womenCategory = categoriesSidebar.locator('a[href="#Women"]');
    await womenCategory.click();

    const womenSubcategory = categoriesSidebar.locator('#Women a:has-text("Dress")');
    await expect(womenSubcategory).toBeVisible();
    await womenSubcategory.click();

    const womenHeader = page.locator('.features_items h2.title');
    await expect(womenHeader).toContainText('WOMEN - DRESS PRODUCTS', { ignoreCase: true });

    const menCategory = categoriesSidebar.locator('a[href="#Men"]');
    await menCategory.click();

    const menSubcategory = categoriesSidebar.locator('#Men a:has-text("Tshirts")');
    await expect(menSubcategory).toBeVisible();
    await menSubcategory.click();

    const menHeader = page.locator('.features_items h2.title');
    await expect(menHeader).toContainText('MEN - TSHIRTS PRODUCTS', { ignoreCase: true });
});