<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
  <xsl:output method="html" encoding="UTF-8" indent="yes" />
  <xsl:param name="ocasion" select="'todas'" />
  <xsl:param name="vista" select="'tarjetas'" />
  <xsl:template match="/floreria">
    <xsl:choose>
      <xsl:when test="$vista = 'tabla'">
        <xsl:call-template name="tabla" />
      </xsl:when>
      <xsl:otherwise>
        <xsl:call-template name="tarjetas" />
      </xsl:otherwise>
    </xsl:choose>
  </xsl:template>
  <xsl:template name="etiqueta-ocasion">
    <xsl:param name="valor" />
    <xsl:choose>
      <xsl:when test="$valor = 'amor'">Amor</xsl:when>
      <xsl:when test="$valor = 'perdon'">Perdón</xsl:when>
      <xsl:when test="$valor = 'cumpleanos'">Cumpleaños</xsl:when>
      <xsl:when test="$valor = 'gracias'">Gracias</xsl:when>
      <xsl:when test="$valor = 'amistad'">Amistad</xsl:when>
      <xsl:otherwise>
        <xsl:value-of select="$valor" />
      </xsl:otherwise>
    </xsl:choose>
  </xsl:template>
  <xsl:template name="tarjetas">
    <xsl:for-each select="flor[$ocasion = 'todas' or ocasion = $ocasion]">
      <xsl:sort select="nombre" />
      <article class="flor-tarjeta">
        <xsl:attribute name="data-ocasion">
          <xsl:value-of select="ocasion" />
        </xsl:attribute>
        <div class="flor-tarjeta__foto">
          <img loading="lazy" width="800" height="1000">
            <xsl:attribute name="src">
              <xsl:value-of select="imagen" />
            </xsl:attribute>
            <xsl:attribute name="alt"> Fotografía de <xsl:value-of select="nombre" />
            </xsl:attribute>
          </img>
          <xsl:if test="@disponible = 'no'">
            <span class="insignia">Agotado</span>
          </xsl:if>
        </div>
        <div class="flor-tarjeta__cuerpo">
          <p class="flor-tarjeta__ocasion">
            <xsl:call-template name="etiqueta-ocasion">
              <xsl:with-param name="valor" select="ocasion" />
            </xsl:call-template>
          </p>
          <h3>
            <xsl:value-of select="nombre" />
          </h3>
          <p class="flor-tarjeta__significado">
            <xsl:value-of select="significado" />
          </p>
          <p class="flor-tarjeta__desc">
            <xsl:value-of select="descripcion" />
          </p>
          <p class="flor-tarjeta__precio"> RD$ <xsl:value-of select="format-number(precio, '#,##0')" />
          </p>
          <a class="boton boton--pequeno">
            <xsl:attribute name="href"> contact.html?flor= <xsl:value-of select="nombre" />
            </xsl:attribute>
    Pedir este ramo </a>
        </div>
      </article>
    </xsl:for-each>
  </xsl:template>
  <xsl:template name="tabla">
    <table class="tabla-flores">
      <caption>Resumen de flores: significado, color, precio y cuidados</caption>
      <thead>
        <tr>
          <th scope="col">Flor</th>
          <th scope="col">Significado</th>
          <th scope="col">Color</th>
          <th scope="col">Precio</th>
          <th scope="col">Cuidado</th>
        </tr>
      </thead>
      <tbody>
        <xsl:for-each select="flor[$ocasion = 'todas' or ocasion = $ocasion]">
          <xsl:sort select="nombre" />
          <tr>
            <th scope="row">
              <xsl:value-of select="nombre" />
            </th>
            <td>
              <xsl:value-of select="significado" />
            </td>
            <td>
              <xsl:value-of select="color" />
            </td>
            <td class="celda-precio"> RD$ <xsl:value-of select="format-number(precio, '#,##0')" />
            </td>
            <td>
              <xsl:value-of select="cuidado" />
            </td>
          </tr>
        </xsl:for-each>
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" colspan="4">Flores mostradas</th>
          <td>
            <xsl:value-of select="count(flor[$ocasion = 'todas' or ocasion = $ocasion])" />
          </td>
        </tr>
      </tfoot>
    </table>
  </xsl:template>
</xsl:stylesheet>