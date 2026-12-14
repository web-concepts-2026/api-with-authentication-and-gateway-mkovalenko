/**
 * @jest-environment jsdom
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { jest } from '@jest/globals';
import { load_page } from '../app.js';

const fake_response = {"data":[{"id":1,"name":"TechPro Laptop Pro","description":"High-performance laptop with 16GB RAM and 512GB SSD","sku":"TP-LP-001","price":1299.99,"sale_price":1199.99,"cost_price":800,"brand_id":1,"supplier_id":1,"stock_quantity":25,"min_stock_level":5,"weight":4.5,"dimensions":"14x9.5x0.7","is_active":1,"is_featured":1,"rating_average":4.6,"rating_count":128,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":2,"name":"SmartLife Smartphone X","description":"5G smartphone with 128GB storage and triple camera","sku":"SL-SX-001","price":899.99,"sale_price":849.99,"cost_price":600,"brand_id":2,"supplier_id":2,"stock_quantity":50,"min_stock_level":10,"weight":0.4,"dimensions":"6.1x3.0x0.3","is_active":1,"is_featured":1,"rating_average":4.4,"rating_count":89,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":3,"name":"EcoTech Solar Panel","description":"100W portable solar panel for outdoor use","sku":"ET-SP-001","price":199.99,"sale_price":null,"cost_price":120,"brand_id":3,"supplier_id":3,"stock_quantity":15,"min_stock_level":3,"weight":8,"dimensions":"20x15x1","is_active":1,"is_featured":0,"rating_average":4.8,"rating_count":45,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":4,"name":"PowerMax Wireless Charger","description":"Fast wireless charging pad for smartphones","sku":"PM-WC-001","price":79.99,"sale_price":69.99,"cost_price":35,"brand_id":4,"supplier_id":4,"stock_quantity":100,"min_stock_level":20,"weight":0.3,"dimensions":"4x4x0.2","is_active":1,"is_featured":0,"rating_average":4.2,"rating_count":67,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":5,"name":"InnovateCorp Smart Watch","description":"Fitness tracking smartwatch with heart rate monitor","sku":"IC-SW-001","price":299.99,"sale_price":null,"cost_price":180,"brand_id":5,"supplier_id":5,"stock_quantity":30,"min_stock_level":8,"weight":0.1,"dimensions":"1.5x1.5x0.3","is_active":1,"is_featured":1,"rating_average":4.5,"rating_count":156,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":6,"name":"TechPro Gaming Mouse","description":"RGB gaming mouse with 16000 DPI sensor","sku":"TP-GM-001","price":89.99,"sale_price":79.99,"cost_price":45,"brand_id":1,"supplier_id":1,"stock_quantity":75,"min_stock_level":15,"weight":0.2,"dimensions":"5x3x1.5","is_active":1,"is_featured":0,"rating_average":4.3,"rating_count":92,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":7,"name":"SmartLife Bluetooth Speaker","description":"Portable waterproof Bluetooth speaker","sku":"SL-BS-001","price":129.99,"sale_price":109.99,"cost_price":70,"brand_id":2,"supplier_id":2,"stock_quantity":40,"min_stock_level":8,"weight":1.2,"dimensions":"8x3x3","is_active":1,"is_featured":0,"rating_average":4.1,"rating_count":78,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":8,"name":"EcoTech LED Bulb Pack","description":"Energy-efficient LED bulbs, pack of 4","sku":"ET-LB-001","price":24.99,"sale_price":19.99,"cost_price":12,"brand_id":3,"supplier_id":3,"stock_quantity":200,"min_stock_level":40,"weight":0.1,"dimensions":"2x2x4","is_active":1,"is_featured":0,"rating_average":4.7,"rating_count":234,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":9,"name":"PowerMax Power Bank","description":"20000mAh portable power bank with fast charging","sku":"PM-PB-001","price":59.99,"sale_price":49.99,"cost_price":30,"brand_id":4,"supplier_id":4,"stock_quantity":60,"min_stock_level":12,"weight":0.8,"dimensions":"6x3x1","is_active":1,"is_featured":0,"rating_average":4.4,"rating_count":89,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"},{"id":10,"name":"InnovateCorp VR Headset","description":"Virtual reality headset for gaming and entertainment","sku":"IC-VR-001","price":399.99,"sale_price":349.99,"cost_price":250,"brand_id":5,"supplier_id":5,"stock_quantity":20,"min_stock_level":5,"weight":1.5,"dimensions":"10x8x6","is_active":1,"is_featured":1,"rating_average":4.6,"rating_count":67,"created_at":"2026-10-21 20:15:15","updated_at":"2026-10-21 20:15:15"}],"pagination":{"page":1,"limit":10,"total":61,"totalPages":7,"hasNext":true,"hasPrev":false}};

const html = readFileSync(join(import.meta.dirname, '../../index.html'), 'utf8');

describe("page loading", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    document.documentElement.innerHTML = html;
    globalThis.fetch = jest.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("fetches JSON and makes HTML from it", async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => fake_response
    });

    await load_page(1);
    const products = document.getElementById("products");

    expect(products.children).toHaveLength(10);
  });
});