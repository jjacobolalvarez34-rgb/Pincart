/* Pincart · colores por tipo de producto: [fondo claro, color del ícono]. Los usan la app, la guía 3D y la landing.
   Un tipo nuevo se agrega aquí y en docs/DISENO.md (ver .claude/rules/datos.md). */
(function (g) {
  const DEPT = {
    frutas: ['#E2F1DA', '#2F7A3A'], carnes: ['#F8E3DF', '#A3402F'], pescaderia: ['#DDEFF3', '#1F6676'], charcuteria: ['#F4E9DC', '#7D5530'],
    panaderia: ['#F6ECD8', '#8A5A1C'], lacteos: ['#E0ECF7', '#2F5F96'], congelados: ['#E1F0F7', '#256E8C'], licores: ['#F3E4EA', '#8A3355'],
    granos: ['#F3EDDC', '#7A5A20'], despensa: ['#FBE8DA', '#A4501E'], desayuno: ['#EFE5DC', '#6B4426'], snacks: ['#FCF0D5', '#9A6500'],
    bebidas: ['#DDF0F2', '#1F6E78'], aseo: ['#E6EDF7', '#34598C'], cuidado: ['#F0E6F5', '#6E4290'], farmacia: ['#E4F2EC', '#1E7356'],
    bebe: ['#EAF3EE', '#3C7A5A'], mascotas: ['#F1EEE2', '#6E6228'], hogar: ['#ECEFF1', '#4A5A66'], electro: ['#E4E7F4', '#3B4A8C'],
    ferreteria: ['#EEEAE4', '#5E5244'], jugueteria: ['#FFF1D6', '#9A5B00'], deportes: ['#E8F0DE', '#4C6B22'], ropa: ['#F5E9EF', '#7E3F5C']
  };
  g.PincartColores = { DEPT, tono: t => DEPT[t] || ['#EEF1EF', '#3A433E'] };
})(typeof window !== 'undefined' ? window : globalThis);
