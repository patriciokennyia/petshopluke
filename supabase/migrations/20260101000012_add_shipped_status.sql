-- 0012: Agrega el estado de pedido 'shipped' ("Enviado")
-- Se ubica entre 'preparing' (Preparando) y 'delivered' (Entregado).
-- Nota: ALTER TYPE ... ADD VALUE no puede usarse y referenciarse en la misma
-- transacción, por eso este archivo solo agrega el valor.

alter type public.order_status add value if not exists 'shipped' before 'delivered';
